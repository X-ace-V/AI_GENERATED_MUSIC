import { NextResponse } from "next/server";
import axios from "axios";

export async function POST(request) {
  const { prompt } = await request.json();

  const API_URL = process.env.API_URL;
  const HF_API_KEY = process.env.HF_API_KEY; // Replace with your actual API key

  if (!HF_API_KEY) {
    return NextResponse.json(
      { error: "Hugging Face API key not set" },
      { status: 500 }
    );
  }

  try {
    let retries = 5;
    let response;

    while (retries > 0) {
      try {
        response = await axios.post(
          API_URL,
          { inputs: prompt },
          {
            headers: {
              Authorization: `Bearer ${HF_API_KEY}`,
              "Content-Type": "application/json",
            },
            responseType: "arraybuffer", // Important for binary data (audio)
          }
        );

        break; // Exit the loop if successful
      } catch (error) {
        if (error.response) {
          const errorData = error.response.data;

          // Attempt to convert the error data to JSON if it's not already an object
          let errorObject;
          if (typeof errorData === "string") {
            try {
              errorObject = JSON.parse(errorData);
            } catch (parseError) {
              console.error("Failed to parse error data as JSON:", parseError);
              errorObject = { error: "An unknown error occurred" };
            }
          } else if (typeof errorData === "object" && errorData !== null) {
            errorObject = errorData;
          } else {
            errorObject = { error: "An unknown error occurred" };
          }

          if (
            errorObject &&
            (errorObject.error === "Model is currently loading" ||
              errorObject.error.includes("currently loading") ||
              errorObject.error === "Task not found for this model") || error.response.status === 404
          ) {
            retries--;
            console.log(
              `Model loading, retrying in 5 seconds... Retries left: ${retries}`
            );
            await new Promise((resolve) => setTimeout(resolve, 5000));
            continue;
          } else {
            return NextResponse.json(
              { error: errorObject.error || "Failed to generate music" },
              { status: 500 }
            );
          }
        } else {
          return NextResponse.json(
            { error: "An error occurred while generating music" },
            { status: 500 }
          );
        }
      }
    }

    if (!response) {
      return NextResponse.json(
        { error: "Model could not be loaded in time" },
        { status: 500 }
      );
    }

    // Convert binary data to Base64
    const base64Data = Buffer.from(response.data).toString("base64");
    const dataURL = `data:audio/mpeg;base64,${base64Data}`; // Assuming MP3 audio

    return NextResponse.json({ dataURL }); // Return data URL
  } catch (error) {
    console.error("Error generating music:", error);
    return NextResponse.json(
      { error: "An error occurred while generating music" },
      { status: 500 }
    );
  }
}