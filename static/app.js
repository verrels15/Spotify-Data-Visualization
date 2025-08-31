/**
 * Name: Verrels Eugeneo
 * Professor Andrew Wilson
 * Advanced Data Visualization
 * Assignment 2
 * Date: 02/22/2025
 * 
 * Description: In this assignment, we are creating a Dashboard Integration feature
 * that combines multiple visualizations into a cohesive dashboard. The dashboard
 * will contain a scatter plot, a bar chart, and a platform comparison chart. Each
 * visualization will be loaded from a separate API endpoint and displayed on the
 * page using D3.js.
 * 
 * Acknowledgement: I have used Microsoft's Copilot to help me generate the code, though I added my
 * own implementation and understanding of it. I also
 * used ChatGPT to help me understand how to add certain aspects of the tooltips and
 * the dropdown menus. I mainly used used the D3.js documentation to help me understand how to
 * create the visualizations and extra features (tooltips, checklist). I will acknolege the sources in the comments of the code 
 * where I used certain AI tools to help me debug code.
 * 
 * Some things that I learned and had fun with in this assignment:
 * 1. I learned how to create a dashboard that integrates multiple visualizations
 * 2. I learned how to fetch data from multiple API endpoints
 * 3. I learned how to create a scatter plot, bar chart, and platform comparison chart
 * 4. I learned how to add interactive elements to the visualizations (tooltips, dropdowns)
 * 5. A container is an HTML element (e.g., <div>, <svg>, <g>, or <body>) that holds your D3 visualization.\
 * 6. I learned about adding event listeners to the visualizations, which helps me to add interactivity to the visualizations.
 * Lastly, I learned SVG is powerful:
 * It selects the main SVG element and appends or modifies its child elements.
    It adds event listeners (like hover effects).
    It positions elements inside the SVG.
    It applies transformations like rotation and translations

  * I added more error implementations in this assignment as per the feedback I got from last assignment. 
    I can check on the console that my warnings and debug are shown on the info slide of the console. I also
    included docstrings for the main functions to help make it more clear. 

    Lastly, d3 has a lot of features! You can literally do anything, which I found cool :) 
 */


  /**
   * Task 1: Initialize the dashboard and set up data loading.
   *
   * @param {string} containerId - Main container element ID
   * @returns {Object} Dashboard configuration object
   */

function initializeDashboard(containerId) {

  // For each API endpoint, create a function to fetch data and log it to the console
  //  (https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)
  async function getTracks() {
    const url = '/api/tracks';
    try {
      const response = await fetch(url);

      // these are the error checkers that I added to help me debug the code in case data is not fetched
      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }

      const json = await response.json();
      console.log(json);
    } catch (error) {
      console.error("Error fetching the tracks!", error.message);
    }
  }

  // this function will get the top artists from the API
  async function getTopArtists() {
    const url = '/api/top-artists';
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }

      const json = await response.json();
      console.log(json);
    } catch (error) {
      console.error("Error fetching top artists:", error.message);
    }
  }

  // this function will get the debug data info from the API
  // the errors will show up on the console if the data is not fetched
  async function getDebugDataInfo() {
    const url = '/api/debug/data-info';
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }

      const json = await response.json();
      console.log(json);
    } catch (error) {
      console.error("Error fetching the DebugDataInfo", error.message);
    }
  }

  // this function will get the platform comparison from the API
  async function getPlatformComparison() {
    const url = '/api/platform-comparison';
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Response status: ${response.status}`);
      }

      const json = await response.json();
      console.log(json);
    } catch (error) {
      console.error("Error fetching the platform comparison!", error.message);
    }
  }

  getTracks();
  getDebugDataInfo();
  getPlatformComparison();
  getTopArtists();
}


 /**
   * Task2: Create a scatter plot visualization using D3.js.
   *
   * @param {string} container - Container element selector
   * @param {Array} data - Streaming data array
   * @param {Object} config - Scatter plot configuration
   * @returns {Object} D3 plot instance
  */
async function createScatterPlot(container,
  width = 1100, height = 600,
  margin = { top: 10, right: 30, bottom: 100, left: 150 }
) {
  
  // this just fetches the data from the API (which I already did above but to be sure I will do it again)
  try {
    const response = await fetch('/api/tracks');
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

    const json = await response.json();
    console.log("Data fetched successfully:", json);

    // all this does is to process data
    let data = json.data.map(track => ({
      track: track["Track"],
      artist: track["Artist"],
      streams: +track["Spotify Streams"],
      playlistReach: +track["Spotify Playlist Reach"]
    }));

    console.log("Processed Scatter Plot Data:", data);

    // create SVG Container and set up margins
    // a container is a div element that will hold the SVG element
    const svg = d3.select(container)
      .append("svg")
      .attr("width", width)
      .attr("height", height);

    // I used to chat GPT for this to help understand if things don't get out of the margins
    // Create a clip path to prevent data overflow
    svg.append("defs").append("clipPath")
      .attr("id", "clip")
      .append("rect")
      .attr("width", width - margin.left - margin.right)
      .attr("height", height - margin.top - margin.bottom);

    // need an area to work with the chart for the data
    const chartArea = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);


      // Constructs a new linear scale with the domains and range (I used chat GPT to help me understand this)
      const x = d3.scaleLinear()
      .domain([100, d3.max(data, d => d.playlistReach)])
      .range([0, width - margin.left - margin.right]);

    const y = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.streams)])
      .range([height - margin.top - margin.bottom, 0]);


    // all this does is to create the x and y axis
    const xAxis = chartArea.append("g")
      .attr("transform", `translate(0,${height - margin.bottom - margin.top})`)
      .call(d3.axisBottom(x));

    const yAxis = chartArea.append("g").call(d3.axisLeft(y));

    // this is the where we create the X axis 
    chartArea.append("text")
      .attr("x", (width - margin.left - margin.right) / 2)
      .attr("y", height - margin.bottom + 40)
      .attr("text-anchor", "middle")
      .style("font-size", "20px")
      .style("fill", "white")
      .text("Spotify Playlist Reach");

    // this is where we create the Y axis
    chartArea.append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -(height - margin.top - margin.bottom) / 2)
      .attr("y", -margin.left + 20)
      .attr("text-anchor", "middle")
      .style("font-size", "20px")
      .style("fill", "white")
      .text("Spotify Streams");

    // Create Tooltip (this is similar to what we did in lab 6 with the tooltip)
    const tooltip = d3.select("body").append("div")
      .attr("class", "tooltip")
      .style("position", "absolute")
      .style("background", "green")
      .style("border", "1px solid #ddd")
      .style("padding", "5px")
      .style("border-radius", "5px")
      .style("visibility", "hidden");

    // in the chartArea we append a group element and give it a class of zoom-layer
    // this would help me zoom in and out of the chart through the use of the mouse
    const zoomLayer = chartArea.append("g")
      .attr("class", "zoom-layer")
      .attr("clip-path", "url(#clip)");

    // since we need to update the scatter plot (new data) we need to create a function that will update the scatter plot
    // copilot reccomended me to create a new function to help add animation for data updates
    function updateScatterPlot(newData) {
      
      x.domain([100, d3.max(newData, d => d.playlistReach)]);
      y.domain([0, d3.max(newData, d => d.streams)]);

      xAxis.transition().duration(1000).call(d3.axisBottom(x));
      yAxis.transition().duration(1000).call(d3.axisLeft(y));

      const circles = zoomLayer.selectAll("circle")
        .data(newData, d => d.track); // Use track name as key for tracking updates

      // remove the old data points
      circles.exit()
        .transition().duration(500)
        .attr("r", 0)
        .remove();

      // add the new data points
      circles.enter().append("circle")
        .attr("cx", d => x(d.playlistReach))
        .attr("cy", d => y(d.streams))
        .attr("r", 5)
        .attr("fill", d => d.streams > 5000000 ? "green" : "blue") // Keep color animation
        .attr("opacity", 0.7)
        .merge(circles) 
        .transition().duration(1000)
        .attr("cx", d => x(d.playlistReach))
        .attr("cy", d => y(d.streams))
        .attr("r", 5);

      // something cool I wanted to add when we click on a circle it will glow
      zoomLayer.selectAll("circle")
        .on("click", function(event, d) {
            zoomLayer.selectAll("circle")
                .style("stroke", "none")
                .style("filter", "none");

            // add glow to clicked circle
            d3.select(this)
                .transition().duration(300)
                .style("stroke", "blue")  // Blue glow
                .style("stroke-width", "6px") // Thick outline
                .style("filter", "drop-shadow(0px 0px 10px blue)"); // Glow effect
        })
        .on("mouseover", (event, d) => {
          tooltip.style("visibility", "visible")
            .html(`
              <strong>${d.track}</strong><br>
              Artist: ${d.artist}<br> 
              Streams: ${d.streams.toLocaleString()}<br>
              Playlist Reach: ${d.playlistReach.toLocaleString()}
            `)
            .style("left", (event.pageX + 10) + "px")
            .style("top", (event.pageY - 10) + "px");
        })
        .on("mousemove", (event) => {
          tooltip.style("left", (event.pageX + 10) + "px")
                 .style("top", (event.pageY - 10) + "px");
        })
        .on("mouseout", () => {
          tooltip.style("visibility", "hidden");
        });
    }

    updateScatterPlot(data);


    // this is the interval that will update the data every 5 seconds
    setInterval(() => {
      console.log("Updating data...");
      const newData = data.map(d => ({
        ...d,

        // to update the data with new values, copilot reccomended me to add a small random variation
        // this allows the dots to move around the chart as I wanted to create a cool animation
        playlistReach: d.playlistReach * (0.9 + Math.random() * 0.2), 
        streams: d.streams * (0.9 + Math.random() * 0.2)
      }));
      updateScatterPlot(newData);
    }, 5000);


    // this is the zoom functionality
    const zoom = d3.zoom()
      .scaleExtent([0.5, 5])
      // this is the translate extent, which is the area that the zoom can move around
      .translateExtent([[0, 0], [width, height]])
      .on("zoom", (event) => {
        const newX = event.transform.rescaleX(x);
        const newY = event.transform.rescaleY(y);
        zoomLayer.attr("transform", event.transform);
        xAxis.call(d3.axisBottom(newX));
        yAxis.call(d3.axisLeft(newY));
      });

    svg.call(zoom);

  } catch (error) {
    console.error("Error fetching scatter plot data!", error.message);
  }
}



/***
 * Task 3: Create an interactive bar chart of top artists.
 * 
 * @param {string} container - Container element selector
 * @param {Object} data - Artist streaming data
 * @param {Object} config - Bar chart configuration
 * @returns {Object} D3 chart instance
 */
async function createTopArtistsChart(container, data, config = {
  width: 1000,
  height: 600,
  margin: { top: 20, right: 30, bottom: 80, left: 160 }
}) {
  try {
    // Fetch data from API
    const response = await fetch('/api/top-artists');
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

    let data = await response.json();
    console.log("Data fetched successfully:", data);

    // Extract relevant fields (artist and streams)
    data = data.map(track => ({
      artist: track["Artist"],
      streams: +track["Spotify Streams"]
    }));

    console.log("Processed Bar Chart Data:", data);

    // extract config values
    const { width, height, margin } = config;

    // this is the color scale that will be used to color the bars (I found this in the D3 documentation
    // https://d3js.org/d3-scale-chromatic/categorical)
    const colorScale = d3.scaleOrdinal(d3.schemeCategory10);

    // this creates the drodown menu that will allow the user to sort the data
    const sortDropdown = d3.select(container)
      .append("select")
      .attr("id", "sort-select")
      .style("padding", "10px")
      .style("background", "var(--spotify-black)")
      .style("color", "var(--spotify-green)")
      .style("border", "2px solid var(--spotify-green)")
      .style("border-radius", "5px")
      .style("cursor", "pointer")
      .style("transition", "all 0.3s ease");

    // these are the sorting options I thought would be helpful for the user
    sortDropdown.selectAll("option")
    // credit to copilot on helping me understand how to create the dropdown menu
    // using a list of options
      .data([
        { value: "streams-desc", text: "Sort by Streams (Highest → Lowest)" },
        { value: "streams-asc", text: "Sort by Streams (Lowest → Highest)" },
        { value: "alpha-asc", text: "Sort by Artist Name (A → Z)" },
        { value: "alpha-desc", text: "Sort by Artist Name (Z → A)" }
      ])
      .enter().append("option")
      .attr("value", d => d.value)
      .text(d => d.text);

    // create SVG container
    const svg = d3.select(container)
      .append("svg")
      .attr("width", width)
      .attr("height", height);

    // set up scales
    let x = d3.scaleBand()
      .domain(data.map(d => d.artist))
      .range([margin.left, width - margin.right])
      .padding(0.4);

    const y = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.streams)])
      .nice()
      .range([height - margin.bottom, margin.top]);

    // create a single tooltip div
    const tooltip = d3.select("body").append("div")
      .attr("class", "tooltip")
      .style("position", "absolute")
      .style("background", "green")
      .style("border", "1px solid #ddd")
      .style("padding", "5px")
      .style("border-radius", "5px")
      .style("visibility", "hidden");

    // create bars with unique colors
    const bars = svg.selectAll("rect")
      .data(data)
      .enter().append("rect")
      .attr("x", d => x(d.artist))
      .attr("y", height - margin.bottom)
      .attr("width", x.bandwidth())
      .attr("height", 0)
      .attr("fill", d => colorScale(d.artist))
      .transition().duration(1000)
      .attr("y", d => y(d.streams))
      .attr("height", d => height - margin.bottom - y(d.streams));

    // add interactive tooltips
    svg.selectAll("rect")

    // this is the hover effect that will change the color of the bar when the user hovers over it
    // credit to this guy (https://medium.com/@kj_schmidt/show-data-on-mouse-over-with-d3-js-3bf598ff8fc2)
      .on("mouseover", (event, d) => {
        d3.select(event.currentTarget)
          .transition().duration(200)
          .attr("fill", "orange");

        tooltip.style("visibility", "visible")
          .html(`
            <strong>${d.artist}</strong><br>
            Streams: ${d.streams.toLocaleString()}
          `);
      })
      .on("mousemove", (event) => {
        tooltip.style("left", (event.pageX + 10) + "px")
               .style("top", (event.pageY - 10) + "px");
      })
      .on("mouseout", (event, d) => {
        d3.select(event.currentTarget)
          .transition().duration(200)
          .attr("fill", colorScale(d.artist)); // restore original color after hover ends 

        tooltip.style("visibility", "hidden");
      });

    const xAxis = svg.append("g")
      .attr("class", "x-axis")
      .attr("transform", `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x))
      .selectAll("text")
      .attr("transform", "rotate(-30)")
      .style("text-anchor", "end");

    const yAxis = svg.append("g")
      .attr("transform", `translate(${margin.left},0)`)
      .call(d3.axisLeft(y));
      
      // the x - axis label
    svg.append("text")
      .attr("x", width / 2)
      .attr("y", height)
      .attr("text-anchor", "middle")
      .style("font-size", "20px")
      .style("fill", "white")
      .text("Artists");

      // the y axis label
    svg.append("text")
      .attr("transform", "rotate(-90)")
      .attr("x", -height / 2)
      .attr("y", 20)
      .attr("text-anchor", "middle")
      .style("font-size", "20px")
      .style("fill", "white")
      .text("Total Spotify Streams");


    // credit to ChatGPT, I got stuck and could not figure out how to sort the data,
    // so I asked ChatGPT and it reccomended me to create a function that will sort the data
    // what this does is that a user will choose a sorting option from the dropdown menu
    // and the data will be sorted based on the option the user chose
    function sortBars(sortType) {
      // if the user chooses to sort by streams in descending order
      if (sortType === "streams-desc") {
        data.sort((a, b) => b.streams - a.streams);

        // if the user chooses to sort by streams in ascending order
      } else if (sortType === "streams-asc") {
        data.sort((a, b) => a.streams - b.streams);
      
      // if the user chooses to sort by artist name in ascending order
      } else if (sortType === "alpha-asc") {
        data.sort((a, b) => a.artist.localeCompare(b.artist));
      
      // if the user chooses to sort by artist name in descending order
      } else if (sortType === "alpha-desc") {
        data.sort((a, b) => b.artist.localeCompare(a.artist));
      }

      x.domain(data.map(d => d.artist));

      // update bars with new data which ever the user chooses
      svg.selectAll("rect")
        .data(data, d => d.artist)
        .transition().duration(1000)
        .attr("x", d => x(d.artist));

      // update X-Axis
      svg.select(".x-axis")
        .transition().duration(1000)
        .call(d3.axisBottom(x))
        .selectAll("text")
        .attr("transform", "rotate(-30)")
        .style("text-anchor", "end");
    }

    sortDropdown.on("change", function () {
      sortBars(this.value);
    });

  } catch (error) {
    console.error("Error fetching bar chart data!", error.message);
  }
}



/**
 * Task 4: This function creates the platform comparison chart
 * 
 * @param {*} container - Container element selector
 * @param {*} data - Platform comparison data 
 * @param {*} config - Visualization configuration
 * @param {*} metric - Comparison metric (total, average, median)
 * @returns {Object} D3 visualization instance
 */
async function createPlatformComparison(container, metric = "total", config = {
  width: 1000,
  height: 600,
  margin: { top: 20, right: 30, bottom: 80, left: 170 }
}) {
  try {
      // fetch data from API
      const response = await fetch('/api/platform-comparison');
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

      const json = await response.json();
      console.log("The data is fetched and working", json);

      // convert object to an array of platforms
      let data = Object.entries(json).map(([platform, values]) => ({
          platform: platform,  
          average: values.average,
          median: values.median,
          total: values.total
      }));

      console.log("Processed Platform Comparison Data:", data);

      // create platform colors based on theme
      const platformColors = {
          "Spotify": "#1DB954",
          "TikTok": "#FF0050",
          "YouTube": "#FF0000"
      };

      // extract config values
      const { width, height, margin } = config;

      // remove previous SVG before drawing a new one
      d3.select(container).select("svg").remove();

      // create SVG container
      const svg = d3.select(container)
          .append("svg")
          .attr("width", width)
          .attr("height", height)
          .append("g")
          .attr("transform", `translate(${margin.left},${margin.top})`);

      // set up scales
      const x = d3.scaleBand()
          .domain(data.map(d => d.platform))
          .range([0, width - margin.left - margin.right])
          .padding(0.4);

      const y = d3.scaleLinear()
          .domain([0, d3.max(data, d => d[metric])])
          .nice()
          .range([height - margin.bottom - margin.top, 0]);

      // create tooltip div
      let tooltip = d3.select(".tooltip");
      if (tooltip.empty()) {
          tooltip = d3.select("body").append("div")
              .attr("class", "tooltip")
              .style("position", "absolute")
              .style("background", "green")
              .style("border", "1px solid #ddd")
              .style("padding", "5px")
              .style("border-radius", "5px")
              .style("visibility", "hidden");
      }

      // create bars with animation
      const bars = svg.selectAll("rect")
          .data(data)
          .enter().append("rect")
          .attr("x", d => x(d.platform))
          .attr("y", height - margin.bottom - margin.top)
          .attr("width", x.bandwidth())
          .attr("height", 0)
          .attr("fill", d => platformColors[d.platform] || "green") 
          .attr("class", d => `bar-${d.platform}`) // Unique class for each platform
          .transition().duration(1000)
          .attr("y", d => y(d[metric]))
          .attr("height", d => height - margin.bottom - margin.top - y(d[metric]));

      // add interactive tooltips
      svg.selectAll("rect")
          .on("mouseover", (event, d) => {
              d3.select(event.currentTarget)
                  .transition().duration(200)
                  .attr("fill", "orange");

              tooltip.style("visibility", "visible")
                  .html(`
                      <strong>${d.platform}</strong><br>
                      ${metric.charAt(0).toUpperCase() + metric.slice(1)}: ${d[metric].toLocaleString()}
                  `);
          })
          .on("mousemove", (event) => {
              tooltip.style("left", (event.pageX + 10) + "px")
                     .style("top", (event.pageY - 10) + "px");
          })
          .on("mouseout", (event, d) => {
              d3.select(event.currentTarget)
                  .transition().duration(200)
                  .attr("fill", platformColors[d.platform] || "green");

              tooltip.style("visibility", "hidden");
          });

      // add X-axis
      svg.append("g")
          .attr("transform", `translate(0,${height - margin.bottom - margin.top})`)
          .call(d3.axisBottom(x));

      // add Y-axis
      svg.append("g")
          .call(d3.axisLeft(y));

      // add Axis Labels
      svg.append("text")
          .attr("x", (width - margin.left - margin.right) / 2)
          .attr("y", height - margin.bottom + 20)
          .attr("text-anchor", "middle")
          .style("font-size", "20px")
          .style("fill", "white")
          .text("Platform");

      svg.append("text")
          .attr("transform", "rotate(-90)")
          .attr("x", -height / 2)
          .attr("y", -margin.left + 40)
          .attr("text-anchor", "middle")
          .style("font-size", "20px")
          .style("fill", "white")
          .text(`Platform ${metric.charAt(0).toUpperCase() + metric.slice(1)}`);

      // add Checkbox Toggles for Viewing Platforms**
      // ensure toggles don’t get recreated every time metric changes
      d3.select(".platform-toggle-container").remove();

      const toggleContainer = d3.select(container)
          .append("div")
          .attr("class", "platform-toggle-container")
          .style("display", "flex")
          .style("gap", "10px")
          .style("margin-top", "10px");

      data.forEach(d => {
          const toggle = toggleContainer.append("label")
              .attr("class", "platform-toggle")
              .style("cursor", "pointer")
              .style("display", "flex")
              .style("align-items", "center");

          const checkbox = toggle.append("input")
              .attr("type", "checkbox")
              .attr("checked", true)
              .attr("data-platform", d.platform)
              .style("margin-right", "5px");

          toggle.append("span")
              .text(d.platform)
              .style("color", "white")
              .style("font-size", "16px");

          checkbox.on("change", function () {
              const selectedPlatform = this.getAttribute("data-platform");
              const isVisible = this.checked;

              // completely hide/show bars instead of just reducing opacity
              d3.selectAll(`.bar-${selectedPlatform}`)
                  .transition().duration(500)
                  .style("display", isVisible ? "block" : "none");
          });
      });

  } catch (error) {
      console.error("Error fetching platform comparison data!", error.message);
  }
}



  // run when the page loads (default metric: total)
  document.addEventListener("DOMContentLoaded", () => {
    createPlatformComparison("#platform-comparison-container", "total");
  
    document.getElementById("metric-select").addEventListener("change", function() {
      createPlatformComparison("#platform-comparison-container", this.value);
    });
  });
  



/**
 * Task 5: Integrate all visualizations into a cohesive dashboard.
 * @param {Object} config - Dashboard configuration
 * @returns {Object} Dashboard controller instance
 */
function integrateVisualizations(config = {
  scatterPlot: '#scatterPlot',
  barChart: '#topArtists',
  platformComparison: '#platform-comparison-container'
}) {
  try {
      // Show loading message before fetching data
      checkIfLoading(true);

      // Load Scatter Plot
      createScatterPlot(config.scatterPlot)
          .catch(error => handleVisualizationError(config.scatterPlot, error));

      // This function is used to create the scatter plot
      document.addEventListener("DOMContentLoaded", () => {
          initializeDashboard("dashboard-container");
      });

      // Load Bar Chart (Top 10 Artists)
      createTopArtistsChart(config.barChart)
          .catch(error => handleVisualizationError(config.barChart, error));

      // Load Platform Comparison (default: Total Streams)
      createPlatformComparison(config.platformComparison, "total")
          .catch(error => handleVisualizationError(config.platformComparison, error));

      // Attach event listener for sorting in Bar Chart
      const sortDropdown = document.getElementById("sort-select");
      if (sortDropdown) {
          sortDropdown.addEventListener("change", function () {
              createTopArtistsChart(config.barChart)
                  .catch(error => handleVisualizationError(config.barChart, error));
          });
      } else {
          console.warn("The Sort dropdown (#sort-select) not found.");
      }

      // attach event listener for metric selection dropdown in Platform Comparison, 
      // which will allow the user to choose the metric they want to compare
      const metricDropdown = document.getElementById("metric-select");
      if (metricDropdown) {
          metricDropdown.addEventListener("change", function () {
              createPlatformComparison(config.platformComparison, this.value)
                  .catch(error => handleVisualizationError(config.platformComparison, error));
          });
      } else {
          console.warn("Be warn!! Metric dropdown (#metric-select) not found.");
      }

      console.log("Dashboard visualizations integrated!");

  } catch (error) {
      console.error("Error initializing dashboard visualizations:", error.message);
  } finally {
      checkIfLoading(false);
  }
}



/**
 * 
 * The last 3 functions are just me thinking about error handling cases
 * CoPilot reccomended me to think about the cases where the data is not fetched
 * and if the visualization fails to load. I added these functions to help me debug the code
 * and pinpoint where the error is coming from.
 */

// Function to display loading indicator
function checkIfLoading(isLoading) {
  const loadingMessage = document.getElementById("loading-message");
  if (loadingMessage) {
      loadingMessage.style.display = isLoading ? "block" : "none";
  }
}


// error handling function to check if visualization fails to load
function handleVisualizationError(container, error) {
  console.error(`error in ${container}:`, error.message);
  const containerElement = document.querySelector(container);
  if (containerElement) {
      containerElement.innerHTML = `<p class="error-message">⚠️ Failed to load data. Please try again later.</p>`;
  }
}

// this is the event listener that will run when the page loads
// it will run the integrateVisualizations function
document.addEventListener("DOMContentLoaded", () => {
  try {
      integrateVisualizations();
  } catch (error) {
      console.error("error on DOMContentLoaded:", error.message);
  }
});
