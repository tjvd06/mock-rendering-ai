# CIMS Chat Demo: Feature Architecture Explanation

This document explains the underlying architecture and data flow of the feature that the `cims_chat_demo` application simulates. The demo showcases a frontend interface that uses an AI model to analyze a filtered set of cases. In a production implementation, the backend would follow these steps:

## Step 2 — Automatic Data Export
The CIMS backend runs a standard database query against the user's currently filtered scope (for example, after applying filters in the sidebar) and exports the matching cases as a CSV or JSON payload. 
* **Note:** This process is functionally equivalent to the existing Excel export feature already present within CIMS. Therefore, no complex new logic is required to gather the data.

## Step 3 — LiteLLM Gateway
The exported dataset, the user's natural language question, and a fixed system prompt are bundled and sent to LiteLLM. 
* LiteLLM serves as an API gateway that routes the unified request to the selected Large Language Model (e.g., Claude, GPT-4o, or Gemini). 
* This abstraction ensures that the feature works without requiring profound changes to the core CIMS application. Switching the active model requires only changing a single configuration value.

## Step 4 — Model Reasoning
The AI model reads the full context of the filtered dataset and processes the user's query. 
* It returns a structured response containing plain text analysis along with structured JSON blocks intended for specific data visualizations (e.g., charts, tables, stat blocks). 
* **Important:** No arbitrary code is executed on the model's side. The model purely analyzes the provided data and returns its findings and rendering specifications.

---

### How to Understand the Demo Document (`cims_chat_demo.js`)
In this frontend demo, the backend steps (Steps 2 through 4) are entirely mocked within the client-side JavaScript to simulate the experience:
* The `casesData` array mocks the output resulting from **Step 2**.
* The `aiResponseParts` array mocks the structured JSON payload returned by the LLM in **Step 4**.
* The JavaScript rendering engine loops through the simulated model response and natively draws the text, metrics, and `Chart.js` graphs onto the interface based on the model's specifications.
