export class CustomError extends Error {
  constructor({ text, detail, statusCode = 500 }) {
    super(text);

    this.name = 'customError';
    this.statusCode = statusCode;

    this.response = {
      data: {
        message: [
          {
            text,
            detail,
          },
        ],
      },
    };
  }
}
