import asyncio
from datetime import datetime, timezone
from uuid import UUID

from fastapi import Cookie
from sqlalchemy import select, update

from app.schemas.enums import AppointmentStatus
from app.features.auth import security
from app.database.models import Appointment, RefreshToken
from app.database.entry_async import AsyncSessionLocal
from app.core.exceptions import AuthenticationError


async def get_event_user(
        refresh_token: str | None = Cookie(default=None)
):
    if refresh_token is None:
        raise AuthenticationError("The user could not be authenticated ..!")

    async with AsyncSessionLocal() as session:
        stmt = (
            select(RefreshToken.user_id)
            .where(
                RefreshToken.token_hash
                == security.hash_token(refresh_token)
            )
        )

        user = await session.scalar(stmt)

    if user is None:
        raise AuthenticationError("The user could not be authenticated")

    return user


subscribers: dict[UUID, set[asyncio.Queue]] = {}


async def notify_subscribers(
        user_id: UUID,
        event: dict
) -> None:
    for q in subscribers.get(user_id, ()):
        q.put_nowait(event)


async def mark_appointments() -> None:
    async with AsyncSessionLocal() as session:
        async with session.begin():
            stmt = (
                update(Appointment)
                .where(
                    Appointment.status == AppointmentStatus.ACTIVE,
                    Appointment.scheduled_date < datetime.now(timezone.utc),
                )
                .values(status=AppointmentStatus.MISSED)
                .returning(
                    Appointment.patient_id,
                    Appointment.id
                )
            )

            all_ = (await session.execute(stmt)).all()

        for user_id, appointment_id in all_:
            await notify_subscribers(
                user_id=user_id,
                event={
                    "type": "appointment_updated",
                    "appointment_id": str(appointment_id)
                }
            )
