import { NextResponse } from 'next/server'

/** 200 success with data payload */
export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status })
}

/** 4xx / 5xx error */
export function err(message: string, status = 400) {
  return NextResponse.json({ success: false, error: message }, { status })
}

/** 201 created */
export function created<T>(data: T) {
  return ok(data, 201)
}

/** 204 no content */
export function noContent() {
  return new NextResponse(null, { status: 204 })
}
