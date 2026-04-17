import { NextRequest, NextResponse } from "next/server";

/**
 * Diagnostic endpoint to verify Deepgram API key configuration
 * GET /api/diagnose
 */
export async function GET(request: NextRequest) {
  const apiKey = process.env.DEEPGRAM_API_KEY;

  console.log("🔍 Running Deepgram API diagnostics...");

  const diagnostics = {
    timestamp: new Date().toISOString(),
    api_key_set: !!apiKey,
    api_key_length: apiKey?.length || 0,
    api_key_preview: apiKey
      ? `${apiKey.substring(0, 8)}...${apiKey.substring(apiKey.length - 4)}`
      : "NOT SET",
    environment: process.env.NODE_ENV,
    deepgram_url: "https://api.deepgram.com/v1/listen",
    status: "unknown"
  };

  if (!apiKey) {
    console.error("❌ DEEPGRAM_API_KEY not configured");
    return NextResponse.json(
      {
        ...diagnostics,
        status: "ERROR",
        error: "DEEPGRAM_API_KEY environment variable not set"
      },
      { status: 500 }
    );
  }

  // Test the API key with a credentials check
  try {
    console.log("🧪 Testing API key validity...");
    
    const testResponse = await fetch(
      "https://api.deepgram.com/v1/models",
      {
        method: "GET",
        headers: {
          Authorization: `Token ${apiKey}`
        }
      }
    );

    console.log(`   Response status: ${testResponse.status}`);

    if (testResponse.status === 200) {
      console.log("✅ API key is valid and working");
      diagnostics.status = "OK";
      return NextResponse.json(diagnostics, { status: 200 });
    } else if (testResponse.status === 401) {
      console.error("❌ API key is invalid or expired (401 Unauthorized)");
      const errorBody = await testResponse.text();
      diagnostics.status = "ERROR";
      return NextResponse.json(
        {
          ...diagnostics,
          error: "Invalid or expired API key (401)",
          details: errorBody.substring(0, 200)
        },
        { status: 401 }
      );
    } else {
      console.error(`⚠️  Unexpected status code: ${testResponse.status}`);
      const errorBody = await testResponse.text();
      diagnostics.status = "WARNING";
      return NextResponse.json(
        {
          ...diagnostics,
          error: `Unexpected status: ${testResponse.status}`,
          details: errorBody.substring(0, 200)
        },
        { status: testResponse.status }
      );
    }
  } catch (error) {
    console.error("❌ Network error during diagnostics:", error);
    diagnostics.status = "ERROR";
    return NextResponse.json(
      {
        ...diagnostics,
        error: "Network error",
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
