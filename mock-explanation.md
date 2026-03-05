

## Step 1: User sets filters

## Step 2: Automatic data export
* **Architecture**: The CIMS backend runs a database query against the filtered scope and exports the matching cases as CSV or JSON (like the excel export currently implemented)

## Step 3: LiteLLM gateway
* **Architecture**: The dataset, user's question, a system prompt and the chat history are sent to LiteLLM to route the request to a model.

## Step 4: Model reasoning
* **Architecture**: The model reads the dataset and returns a structured response consisting of a mix of text analysis and JSON blocks for visualizations. No code runs on the model's side.
* **Mock Implementation**: The structured response from the LLM is simulated using the `aiResponseParts` array in `cims_chat_demo.js`. This array contains objects (simulating JSON blocks) with different `type` attributes:
  * `text`: Contains the textual analysis (using HTML/markdown).
  * `stats`: Contains key metric highlights.
  * `chart` and `charts-row`: Contain the raw data and configuration (labels, datasets, colors) needed to draw a chart.
  * `table`: Contains headers and row data.

## Step 5: Browser rendering
* **Architecture**: The CIMS frontend receives the response, separates the text blocks from the JSON visual blocks, and renders them. Text is shown as markdown, and Chart.js renders the JSON chart data directly in the browser without server involvement.

* **Mock Implementation**: 
  * The core rendering logic lives in the `renderPart(part, container)` function in `cims_chat_demo.js`.
  * The `animateResponse()` function simulates the streaming/loading experience by looping through the `aiResponseParts` array with a slight delay.
  * For each part, `renderPart` checks `part.type` and generates the corresponding DOM elements.


  * **How charts are rendered**: If the type is `chart` or `charts-row`, the frontend creates a `<canvas>` element and passes the simulated JSON configuration (`part.data`, `part.chartType`, etc.) directly into a `new Chart()` instance from the Chart.js library (which is loaded in the `cims_chat_demo.html` `<head>`).
