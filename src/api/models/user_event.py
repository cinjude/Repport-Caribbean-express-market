

import enum

from sqlalchemy import event

from extensions import db
from .base import enum_column, utcnow, UserAction


class UserEvent(db.Model):
    __tablename__ = "user_event"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey(
        "user.id"), nullable=False, index=True)
    actor_id = db.Column(db.Integer, db.ForeignKey("user.id"))
    action = enum_column(UserAction, default=UserAction.UPDATED)
    note = db.Column(db.String(255))
    created_at = db.Column(db.DateTime(timezone=True),
                           nullable=False, default=utcnow)

    user = db.relationship("User", foreign_keys=[user_id])
    actor = db.relationship("User", foreign_keys=[actor_id])

    @classmethod
    def record(cls, user, actor, action, note=None):
        row = cls(user=user, actor=actor, action=action,
                  note=note[:255] if note else None)
        db.session.add(row)
        return row

    def serialize(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "action": self.action.value,
            "by": {"id": self.actor.id, "name": self.actor.name} if self.actor else
                  {"id": None, "name": "Server command"},
            "note": self.note,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f"<UserEvent user={self.user_id} {self.action.value}>"


@event.listens_for(UserEvent, "before_update")
def _block_update(mapper, connection, target):
    raise ValueError("User history can't be changed.")


@event.listens_for(UserEvent, "before_delete")
def _block_delete(mapper, connection, target):
    raise ValueError("User history can't be deleted.")
