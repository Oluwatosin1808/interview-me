import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const audioBlob = await request.blob();
    const audioSize = audioBlob.size;
    const sizeInKB = (audioSize / 1024).toFixed(2);

    console.log("📦 Deepgram API - Request received:");
    console.log(`   Size: ${sizeInKB}KB`);
    console.log(`   Type: ${audioBlob.type || "(no type)"}`);

    if (audioSize === 0) {
      console.error("❌ Audio blob is empty!");
      return NextResponse.json(
        { error: "Audio data is empty" },
        { status: 400 }
      );
    }

    const apiKey = process.env.DEEPGRAM_API_KEY;
    
    if (!apiKey) {
      console.error("❌ DEEPGRAM_API_KEY environment variable not set");
      return NextResponse.json(
        { error: "DEEPGRAM_API_KEY is not configured" },
        { status: 500 }
      );
    }

    // Log API key format (without exposing full key)
    console.log(`🔑 API Key length: ${apiKey.length} chars`);
    console.log(`   First 12 chars: ${apiKey.substring(0, 12)}`);
    console.log(`   Last 4 chars: ${apiKey.substring(apiKey.length - 4)}`);

    // Build Deepgram URL with proper encoding
    const urlParams = new URLSearchParams({
      model: "nova-2",
      language: "en",
      smart_format: "true",
      filler_words: "false"
    });

    const deepgramUrl = `https://api.deepgram.com/v1/listen?${urlParams.toString()}`;
    console.log(`📍 Endpoint: api.deepgram.com/v1/listen`);
    console.log(`📋 Query params: ${urlParams.toString()}`);

    // Determine correct Content-Type
    let contentType = audioBlob.type;
    if (!contentType || contentType === "") {
      // Default to webm if no type detected
      contentType = "audio/webm";
      console.log(`⚠️  No Content-Type detected, using default: ${contentType}`);
    } else {
      console.log(`✓ Content-Type: ${contentType}`);
    }

    console.log("🚀 Sending to Deepgram...");

    const deepgramResponse = await fetch(deepgramUrl, {
      method: "POST",
      headers: {
        "Authorization": `Token ${apiKey}`,
        "Content-Type": contentType
      },
      body: audioBlob
    });

    const statusCode = deepgramResponse.status;
    console.log(`📊 Response status: ${statusCode}`);

    if (!deepgramResponse.ok) {
      const responseText = await deepgramResponse.text();
      console.error(`❌ ERROR from Deepgram (${statusCode}):`);
      console.error(`   Raw response: ${responseText.substring(0, 200)}`);

      let errorDetails: unknown;
      try {
        errorDetails = JSON.parse(responseText);
        console.error(`   Parsed error:`, errorDetails);
      } catch {
        errorDetails = { raw_response: responseText };
      }

      // 401 = auth error
      if (statusCode === 401) {
        console.error("   → Invalid API key or authentication failed");
      }
      // 400 = bad request
      if (statusCode === 400) {
        console.error("   → Invalid request format or unsupported audio codec");
      }
      // 429 = rate limit
      if (statusCode === 429) {
        console.error("   → Rate limited by Deepgram");
      }
      // 500 = server error
      if (statusCode === 500 || statusCode === 502 || statusCode === 503) {
        console.error("   → Deepgram server error - may be temporary");
      }

      return NextResponse.json(
        {
          error: `Deepgram error (${statusCode})`,
          details: errorDetails,
          info: {
            size_kb: sizeInKB,
            content_type: contentType,
            api_key_length: apiKey.length
          }
        },
        { status: statusCode }
      );
    }

    // Parse successful response
    const result = await deepgramResponse.json();
    console.log("✅ Deepgram response parsed successfully");

    // Extract transcript with error handling
    const transcript =
      result.results?.channels?.[0]?.alternatives?.[0]?.transcript ||
      result.results?.channels?.[0]?.alternatives?.[0]?.transcript ||
      "";

    if (!transcript) {
      console.warn("⚠️  No transcript in response. Full result:", result);
      return NextResponse.json(
        { transcript: "(silence or unintelligible audio)" },
        { status: 200 }
      );
    }

    // Log confidence if available
    const confidence =
      result.results?.channels?.[0]?.alternatives?.[0]?.confidence;
    if (confidence !== undefined) {
      console.log(`   Confidence: ${(confidence * 100).toFixed(1)}%`);
    }

    console.log(
      `📝 Transcript: "${transcript.substring(0, 60)}${transcript.length > 60 ? "..." : ""}"`
    );
    console.log(`   Length: ${transcript.length} chars`);

    return NextResponse.json({ transcript });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorStack = error instanceof Error ? error.stack : "";

    console.error("❌ FATAL ERROR in transcribe route:");
    console.error(`   Message: ${errorMessage}`);
    if (errorStack) {
      console.error(`   Stack: ${errorStack.split("\n").slice(0, 3).join("\n")}`);
    }

    return NextResponse.json(
      {
        error: "Transcription service error",
        details: {
          message: errorMessage,
          type: error instanceof Error ? error.constructor.name : typeof error
        }
      },
      { status: 500 }
    );
  }
}
