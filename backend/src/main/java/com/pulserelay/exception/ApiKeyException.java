package com.pulserelay.exception;

/**
 * Exception thrown when API key authentication fails
 */
public class ApiKeyException extends RuntimeException {

    public ApiKeyException(String message) {
        super(message);
    }

    public ApiKeyException(String message, Throwable cause) {
        super(message, cause);
    }
}
