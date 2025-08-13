import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, organizationType, memberCount, adminName, adminEmail, password } = body;
    
    // Validation
    if (!name || !email || !organizationType || !memberCount || !adminName || !adminEmail || !password) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields' }, 
        { status: 400 }
      );
    }
    
    // Generate slug from organization name
    const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]+/g, '');
    
    // In a real application, you would:
    // 1. Check if the slug already exists
    // 2. Store the data in your database
    // 3. Send verification email
    // 4. Create default settings for the organization
    
    // For this demo, we'll simulate a successful registration
    
    // Simulate database storage delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return NextResponse.json({
      success: true,
      organization: {
        id: Date.now().toString(),
        name,
        email,
        organizationType,
        memberCount,
        slug,
        createdAt: new Date().toISOString()
      },
      portalUrl: `/portal/${slug}`
    }, { status: 201 });
    
  } catch (error) {
    console.error('Error registering organization:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}