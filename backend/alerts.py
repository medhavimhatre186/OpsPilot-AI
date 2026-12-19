
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from database import get_db
from models import Alert, User
from auth import get_current_user


router = APIRouter(
    prefix="/api/alerts",
    tags=["Alerts"]
)


# Request model
class AlertCreate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    message: str = Field(min_length=1)
    severity: str = Field(default="warning")


# Convert database alert into API response
def format_alert(alert):
    return {
        "id": alert.id,
        "title": alert.title,
        "message": alert.message,
        "severity": alert.severity,
        "read": alert.is_read,
        "time": alert.created_at.isoformat() if alert.created_at else None
    }


# CREATE ALERT
@router.post("/", status_code=status.HTTP_201_CREATED)
def create_alert(
    alert_data: AlertCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    severity = alert_data.severity.lower()

    if severity not in ["warning", "critical"]:
        raise HTTPException(
            status_code=400,
            detail="Severity must be warning or critical."
        )

    new_alert = Alert(
        user_id=current_user.id,
        title=alert_data.title.strip(),
        message=alert_data.message.strip(),
        severity=severity
    )

    db.add(new_alert)
    db.commit()
    db.refresh(new_alert)

    return format_alert(new_alert)


# GET ALL ALERTS FOR LOGGED-IN USER
@router.get("/")
def get_alerts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    alerts = (
        db.query(Alert)
        .filter(Alert.user_id == current_user.id)
        .order_by(Alert.created_at.desc())
        .all()
    )

    return {
        "total": len(alerts),
        "unread": sum(not alert.is_read for alert in alerts),
        "alerts": [format_alert(alert) for alert in alerts]
    }


# MARK ONE ALERT AS READ
@router.patch("/{alert_id}/read")
def mark_alert_read(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    alert = (
        db.query(Alert)
        .filter(
            Alert.id == alert_id,
            Alert.user_id == current_user.id
        )
        .first()
    )

    if not alert:
        raise HTTPException(
            status_code=404,
            detail="Alert not found."
        )

    alert.is_read = True
    db.commit()
    db.refresh(alert)

    return format_alert(alert)


# MARK ALL ALERTS AS READ
@router.patch("/read-all")
def mark_all_alerts_read(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db.query(Alert).filter(
        Alert.user_id == current_user.id,
        Alert.is_read == False
    ).update(
        {Alert.is_read: True},
        synchronize_session=False
    )

    db.commit()

    return {"message": "All alerts marked as read."}


# DELETE ONE ALERT
@router.delete("/{alert_id}")
def delete_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    alert = (
        db.query(Alert)
        .filter(
            Alert.id == alert_id,
            Alert.user_id == current_user.id
        )
        .first()
    )

    if not alert:
        raise HTTPException(
            status_code=404,
            detail="Alert not found."
        )

    db.delete(alert)
    db.commit()

    return {"message": "Alert deleted successfully."}


# DELETE ALL ALERTS FOR LOGGED-IN USER
@router.delete("/")
def clear_all_alerts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    db.query(Alert).filter(
        Alert.user_id == current_user.id
    ).delete(synchronize_session=False)

    db.commit()

    return {"message": "All alerts deleted successfully."}
