interface SuccessResult<T> {
	success: true
	data: T
}

interface ErrorResult {
	success: false
	error: string
}

export type Result<T> = SuccessResult<T> | ErrorResult

export const success = <T>(data: T): SuccessResult<T> => ({
	success: true,
	data,
})

export const error = (message: string): ErrorResult => ({
	success: false,
	error: message,
})

export const isSuccess = <T>(result: Result<T>): result is SuccessResult<T> => {
	return result.success
}

export const isError = <T>(result: Result<T>): result is ErrorResult => {
	return !result.success
}
