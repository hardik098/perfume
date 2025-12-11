import { revalidatePath } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { path } = await request.json()
    
    if (!path) {
      return NextResponse.json(
        { message: 'Path is required' },
        { status: 400 }
      )
    }

    // Revalidate the specified path
    revalidatePath(path)
    
    return NextResponse.json({
      message: `Successfully revalidated path: ${path}`,
      revalidated: true,
      now: Date.now(),
    })
  } catch (_error) {
    // Error occurred - return generic error response
    return NextResponse.json(
      { message: 'An error occurred while revalidating the path' },
      { status: 500 }
    )
  }
}
