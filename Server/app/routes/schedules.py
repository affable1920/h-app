import logging
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.schemas.pagination import PaginatedResponse, PaginationParams
from app.services.DrService import DoctorService
from app.core.exceptions import ScheduleHasAppointments
from app.features.auth.dependencies import require_doctor
from app.services.SchedulingService import ScheduleService

from app.database.models import Doctor
from app.database.entry_async import get_db

from app.schemas.schedule import (
    CreateSchedule,
    DoctorScheduleResponse,
    Schedule,
    ScheduleActivationUpdate
)


logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/schedules",
    tags=["schedules"],
    dependencies=[Depends(require_doctor)]
)


@router.get(
    "",
    response_model=PaginatedResponse[DoctorScheduleResponse]
)
async def get_doctor_schedules(
    doctor: Doctor = Depends(require_doctor),
    session: AsyncSession = Depends(get_db),
    pagination_params: PaginationParams = Depends(),
    search_query: str | None = Query(default=None, alias="searchQuery")
):
    count, objs = await ScheduleService.get_schedules_for_doctor(
        session=session,
        doctor_id=doctor.id,
        search_query=search_query,
        pagination_params=pagination_params
    )

    return DoctorService.create_paginated_response(
        objs,
        count,
        pagination_params
    )


@router.get(
    "/{schedule_id}",
    response_model=Schedule
)
async def get_schedule(
    schedule_id: UUID,
    session: AsyncSession = Depends(get_db),
    doctor: Doctor = Depends(require_doctor)
):
    return await ScheduleService.get_schedule_for_doctor(
        schedule_id=schedule_id,
        doctor_id=doctor.id,
        session=session
    )


@router.post(
    path="",
    response_model=DoctorScheduleResponse,
    status_code=201
)
async def create_schedule(
    data: CreateSchedule,
    doctor: Doctor = Depends(require_doctor),
    session: AsyncSession = Depends(get_db),
):
    created = await ScheduleService.create_schedule(
        doctor_id=doctor.id,
        session=session,
        payload=data
    )

    await session.commit()
    return DoctorScheduleResponse.model_validate(created)


@router.patch(
    "/{schedule_id}/activation",
    status_code=204
)
async def alter_schedule_activation(
    schedule_id: UUID,
    activation_value: ScheduleActivationUpdate,
    doctor: Doctor = Depends(require_doctor),
    session: AsyncSession = Depends(get_db),
):
    await ScheduleService.alter_schedule_activation(
        schedule_id=schedule_id,
        doctor_id=doctor.id,
        session=session,
        val=activation_value.is_active
    )

    await session.commit()


@router.delete(
    path="/{schedule_id}",
    response_model=None,
    status_code=204
)
async def remove_schedule(
    schedule_id: UUID,
    doctor: Doctor = Depends(require_doctor),
    session: AsyncSession = Depends(get_db)
):
    try:
        await ScheduleService.remove_schedule(
            schedule_id=schedule_id,
            doctor_id=doctor.id,
            session=session,
        )

        await session.commit()

    except ScheduleHasAppointments as e:
        raise HTTPException(
            409,
            detail={
                "message": e.message,
                "code": e.code,
            }
        )
