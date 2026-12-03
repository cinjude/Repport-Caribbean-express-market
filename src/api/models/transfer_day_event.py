"""
models/transfer_day_event.py — the history of every money transfer day.

Same rules as ReportEvent:
    1. Rows are only ADDED. Never changed, never deleted.
    2. The numbers are COPIED here (snapshot), so the history shows
       what the day said at that moment, even after later changes.
"""

import enum
from decimal import Decimal

from sqlalchemy import Numeric, event

from extensions import db
from .base import enum_column, money, utcnow, DayAction


class TransferDayEvent(db.Model):
    __tablename__ = "transfer_day_event"

    id = db.Column(db.Integer, primary_key=True)
    day_id = db.Column(db.Integer, db.ForeignKey(
        "transfer_day.id"), nullable=False, index=True)
    actor_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    action = enum_column(DayAction, default=DayAction.EDITED)
    note = db.Column(db.String(255))

    gross_cash = db.Column(Numeric(10, 2), nullable=False)
    card_total = db.Column(Numeric(10, 2), nullable=False)
    refunds_total = db.Column(Numeric(10, 2), nullable=False)
    counted_cash = db.Column(Numeric(10, 2), nullable=False)

    created_at = db.Column(db.DateTime(timezone=True),
                           nullable=False, default=utcnow)

    day = db.relationship(
        "TransferDay",
        backref=db.backref("events", order_by="TransferDayEvent.id"),
    )
    actor = db.relationship("User")

    @classmethod
    def record(cls, day, actor, action, note=None):
        row = cls(
            day=day,
            actor=actor,
            action=action,
            note=note[:255] if note else None,
            gross_cash=day.gross_cash,
            card_total=day.card_total,
            refunds_total=day.refunds_total,
            counted_cash=day.counted_cash,
        )
        db.session.add(row)
        return row

    @property
    def expected_cash(self):
        return Decimal(self.gross_cash) - Decimal(self.refunds_total)

    @property
    def difference(self):
        return Decimal(self.counted_cash) - self.expected_cash

    def serialize(self):
        return {
            "id": self.id,
            "action": self.action.value,
            "by": {"id": self.actor.id, "name": self.actor.name, "role": self.actor.role.value}
            if self.actor else None,
            "note": self.note,
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "gross_cash": money(self.gross_cash),
            "card_total": money(self.card_total),
            "refunds_total": money(self.refunds_total),
            "expected_cash": money(self.expected_cash),
            "counted_cash": money(self.counted_cash),
            "difference": money(self.difference),
        }

    def __repr__(self):
        return f"<TransferDayEvent day={self.day_id} {self.action.value}>"


@event.listens_for(TransferDayEvent, "before_update")
def _block_update(mapper, connection, target):
    raise ValueError("Transfer day history can't be changed.")


@event.listens_for(TransferDayEvent, "before_delete")
def _block_delete(mapper, connection, target):
    raise ValueError("Transfer day history can't be deleted.")
