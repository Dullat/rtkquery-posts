const CustomApiError = require('./custom.error')

class UnauthorizedError extends CustomApiError {
    constructor(message) {
        super(message, 401);
    }
}

module.exports = UnauthorizedError