from rest_framework.exceptions import APIException
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    """
    Custom exception handler for consistent error responses.
    """
    response = {
        'error': str(exc),
        'status_code': status.HTTP_500_INTERNAL_SERVER_ERROR,
    }

    if isinstance(exc, APIException):
        response['status_code'] = exc.status_code
        if hasattr(exc, 'detail'):
            response['error'] = exc.detail

    return Response(response, status=response['status_code'])


class ValidationError(APIException):
    status_code = status.HTTP_400_BAD_REQUEST
    default_detail = 'Invalid request.'


class PermissionDenied(APIException):
    status_code = status.HTTP_403_FORBIDDEN
    default_detail = 'Permission denied.'


class NotFound(APIException):
    status_code = status.HTTP_404_NOT_FOUND
    default_detail = 'Resource not found.'
