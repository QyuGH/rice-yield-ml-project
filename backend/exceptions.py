class AppError(Exception):
    def __init__(
        self,
        message: str,
        status_code: int = 500,
        details: list[dict[str, str]] | None = None,
    ) -> None:
        super().__init__(message)
        self.message: str = message
        self.status_code: int = status_code
        self.details: list[dict[str, str]] | None = details


class ArtifactLoadError(AppError):
    def __init__(self, message: str) -> None:
        super().__init__(message=message, status_code=500)


class InputValidationError(AppError):
    def __init__(self, message: str, details: list[dict[str, str]]) -> None:
        super().__init__(message=message, status_code=422, details=details)