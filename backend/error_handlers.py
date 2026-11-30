import logging
from typing import Any
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from exceptions import AppError

logger: logging.Logger = logging.getLogger(__name__)


def build_error_payload(
    message: str,
    details: list[dict[str, str]] | None = None,
) -> dict[str, Any]:
    error_body: dict[str, Any] = {"message": message}
    if details:
        error_body["details"] = details
    return {"error": error_body}


async def app_error_handler(request: Request, exc: AppError) -> JSONResponse:
    logger.warning("Application error on %s: %s", request.url.path, exc.message)
    return JSONResponse(
        status_code=exc.status_code,
        content=build_error_payload(exc.message, exc.details),
    )


async def validation_error_handler(
    request: Request,
    exc: RequestValidationError,
) -> JSONResponse:
    details: list[dict[str, str]] = []
    for err in exc.errors():
        loc: tuple[Any, ...] = err.get("loc", ())
        field_name: str = str(loc[-1]) if loc else "input"
        raw_msg: str = str(err.get("msg", "Invalid value."))
        clean_msg: str = raw_msg.removeprefix("Value error, ").strip()
        if not clean_msg.endswith("."):
            clean_msg = f"{clean_msg}."
        details.append({"field": field_name, "message": clean_msg})
    logger.warning("Validation error on %s: %s", request.url.path, details)
    return JSONResponse(
        status_code=422,
        content=build_error_payload("Please check your input values.", details),
    )


async def unexpected_error_handler(
    request: Request,
    exc: Exception,
) -> JSONResponse:
    logger.exception("Unexpected error on %s", request.url.path, exc_info=exc)
    return JSONResponse(
        status_code=500,
        content=build_error_payload(
            "Something went wrong on our end. Please try again."
        ),
    )


def register_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(AppError, app_error_handler)
    app.add_exception_handler(RequestValidationError, validation_error_handler)
    app.add_exception_handler(Exception, unexpected_error_handler)