const CSV_FILE = "salaryData.csv";

const MALE_CATEGORY = "Male";
const FEMALE_CATEGORY = "Female";

const NAME_COLUMN = "Name";
const CATEGORY_COLUMN = "Category";
const SALARY_COLUMN = "AnnualSalary";

// const MALE_COLOR = "#559bd6";
const FEMALE_COLOR = "#8264aa";

const FEMALE_LABEL_COUNT = 18;

const MALE_BOX = {
  x0: 0.02,
  y0: 0.08,
  x1: 0.48,
  y1: 0.9,
};

const FEMALE_BOX = {
  x0: 0.52,
  y0: 0.08,
  x1: 0.98,
  y1: 0.9,
};

// creates scattered

function makePositions(count) {
  let positions = [];

  let columns = Math.ceil(Math.sqrt(count));
  let rows = Math.ceil(count / columns);

  for (let i = 0; i < count; i++) {
    let col = i % columns;
    let row = Math.floor(i / columns);

    let x = (col + 0.5) / columns;
    let y = 1 - (row + 0.5) / rows;

    // small controlled offsets to make it less rigid
    if (row % 2 === 1) x += 0.04;
    if (col % 2 === 1) y -= 0.035;
    if (i % 3 === 0) x -= 0.025;
    if (i % 4 === 0) y += 0.02;

    // keep inside the invisible female comparison area
    x = Math.max(0.08, Math.min(0.92, x));
    y = Math.max(0.08, Math.min(0.92, y));

    positions.push([x, y]);
  }

  return positions;
}

// make long names into 2 lines

function formatName(name) {
  const parts = name.split(" ");

  if (parts.length <= 1) {
    return name;
  }

  return `${parts[0]}<br>${parts.slice(1).join(" ")}`;
}

d3.csv(CSV_FILE).then((salaryData) => {
  let malePlayer = salaryData.find(
    (row) => row[CATEGORY_COLUMN].trim() === MALE_CATEGORY,
  );

  let femalePlayers = salaryData
    .filter((row) => row[CATEGORY_COLUMN].trim() === FEMALE_CATEGORY)
    .sort(
      (a, b) => parseFloat(b[SALARY_COLUMN]) - parseFloat(a[SALARY_COLUMN]),
    );

  let maleName = malePlayer[NAME_COLUMN].trim();
  let maleSalary = parseFloat(malePlayer[SALARY_COLUMN]);

  let shapes = [];
  let annotations = [];

  let hoverX = [];
  let hoverY = [];
  let hoverText = [];
  let hoverSize = [];

  // female player blocks

  let femalePositions = makePositions(femalePlayers.length);

  femalePlayers.forEach((player, index) => {
    let name = player[NAME_COLUMN].trim();
    let salary = parseFloat(player[SALARY_COLUMN]);

    let relativeX = femalePositions[index][0];
    let relativeY = femalePositions[index][1];

    let x = FEMALE_BOX.x0 + relativeX * (FEMALE_BOX.x1 - FEMALE_BOX.x0);
    let y = FEMALE_BOX.y0 + relativeY * (FEMALE_BOX.y1 - FEMALE_BOX.y0);

    // slightly larger blocks, but controlled
    let size = 0.035 + Math.sqrt(salary / maleSalary) * 0.14;

    let opacity = Math.max(0.48, 1 - index * 0.018);

    shapes.push({
      type: "rect",
      x0: x - size / 2,
      y0: y - size / 2,
      x1: x + size / 2,
      y1: y + size / 2,
      fillcolor: `rgba(170, 114, 223, ${opacity})`,
      line: { width: 0 },
    });

    if (index < FEMALE_LABEL_COUNT) {
      annotations.push({
        x: x,
        y: y,
        text: `<b>${formatName(name)}</b>`,
        showarrow: false,
        font: { size: 8, color: "#111" },
      });
    }

    hoverX.push(x);
    hoverY.push(y);
    hoverSize.push(size * 760);

    hoverText.push(
      `<b>${name}</b><br>` +
        `Annual income: €${salary}M<br>` +
        `${((salary / maleSalary) * 100).toFixed(1)}% of Messi's annual income`,
    );
  });

  // invisible hover layer

  const hookData = [
    {
      x: hoverX,
      y: hoverY,
      mode: "markers",
      marker: {
        size: hoverSize,
        opacity: 0,
      },
      text: hoverText,
      hovertemplate: "%{text}<extra></extra>",
      showlegend: false,
    },
  ];

  // Layout

  const hookLayout = {
    font: {
      family: "Lora, sans-serif",
      color: "#111",
    },

    title: {
      text: "<b>The Scale of Football's Pay Gap</b>",
      font: { size: 17, color: "#111" },
    },

    shapes: shapes,

    annotations: [
      {
        x: (MALE_BOX.x0 + MALE_BOX.x1) / 2,
        y: 0.96,
        text: "<b>Male Super Star</b>",
        showarrow: false,
        font: { size: 16 },
      },
      {
        x: (FEMALE_BOX.x0 + FEMALE_BOX.x1) / 2,
        y: 0.951,
        text: "<b>Female Super Stars</b><br><span style='font-size:11px'>Hover to see annual income</span>",
        showarrow: false,
        font: { size: 15 },
      },
      ...annotations,
    ],

    xaxis: {
      range: [0, 1],
      visible: false,
      fixedrange: true,
    },

    yaxis: {
      range: [0, 1],
      visible: false,
      fixedrange: true,
    },

    hovermode: "closest",

    hoverlabel: {
      bgcolor: "rgba(252, 248, 248, 0.96)",
      bordercolor: "rgba(0,0,0,0)",

      font: {
        family: "Lora, sans-serif",
        size: 13,
        color: "#111",
      },

      align: "left",
    },

    paper_bgcolor: "rgba(0,0,0,0)",
    plot_bgcolor: "rgba(0,0,0,0)",
    margin: { l: 5, r: 5, t: 85, b: 5 },

    showlegend: false,
  };

  Plotly.newPlot("hookPlotly", hookData, hookLayout);
});

// revenue structure section

d3.csv("revenueData.csv").then((revenueData) => {
  revenueData.forEach((row) => {
    row.TotalRevenue = parseFloat(row.TotalRevenue);
    row.Matchday = parseFloat(row.Matchday);
    row.Broadcasting = parseFloat(row.Broadcasting);
    row.Sponsorship = parseFloat(row.Sponsorship);
  });

  const countryCodes = [...new Set(revenueData.map((row) => row.Code))];
  const countryNames = [...new Set(revenueData.map((row) => row.Country))];

  const mapData = [
    {
      type: "choropleth",
      locationmode: "ISO-3",
      locations: countryCodes,
      z: countryCodes.map(() => 1),
      text: countryNames,
      hovertemplate: "%{text}<extra></extra>",
      colorscale: [
        [0, "#8ca0cf"],
        [1, "#8ca0cf"],
      ],
      showscale: false,
      marker: {
        line: {
          color: "white",
          width: 1,
        },
      },
    },
  ];

  const mapLayout = {
    geo: {
      scope: "europe",
      projection: {
        type: "mercator",
      },

      //fixed perspective
      lonaxis: {
        range: [-12, 18],
      },
      lataxis: {
        range: [35, 58],
      },

      showland: true,
      landcolor: "#d8d8d8",
      showcountries: true,
      countrycolor: "white",
      showframe: false,
      showcoastlines: false,
      bgcolor: "rgba(0,0,0,0)",
    },

    dragmode: false,
    margin: { l: 0, r: 0, t: 0, b: 0 },
    paper_bgcolor: "rgba(0,0,0,0)",
  };

  Plotly.newPlot("revenueMap", mapData, mapLayout);

  function updateRevenuePanel(country) {
    const countryRows = revenueData.filter((row) => row.Country === country);
    const male = countryRows.find((row) => row.LeagueType === "Male");
    const female = countryRows.find((row) => row.LeagueType === "Female");

    document.getElementById("selectedCountry").innerText = country;
    document.getElementById("maleLeagueName").innerText = male.LeagueName;
    document.getElementById("femaleLeagueName").innerText = female.LeagueName;

    document.getElementById("maleRevenue").innerText = `€${male.TotalRevenue}M`;
    document.getElementById("femaleRevenue").innerText =
      `€${female.TotalRevenue}M`;

    const gap = (male.TotalRevenue / female.TotalRevenue).toFixed(0);

    document.getElementById("revenueGapText").innerText =
      `${male.LeagueName} reports around ${gap} times the revenue of ${female.LeagueName}.`;

    const chartData = [
      {
        y: ["Women", "Men"],
        x: [female.Matchday, male.Matchday],
        name: "Matchday",
        type: "bar",
        orientation: "h",
        marker: { color: "#728dcc" },
      },
      {
        y: ["Women", "Men"],
        x: [female.Broadcasting, male.Broadcasting],
        name: "Broadcasting",
        type: "bar",
        orientation: "h",
        marker: { color: "#f1ce7c" },
      },
      {
        y: ["Women", "Men"],
        x: [female.Sponsorship, male.Sponsorship],
        name: "Sponsorship",
        type: "bar",
        orientation: "h",
        marker: { color: "#96cb8a" },
      },
    ];

    const chartLayout = {
      font: {
        family: "Lora, sans-serif",
        color: "#111",
      },

      barmode: "stack",

      xaxis: {
        title: "",
        range: [0, 100],
        showgrid: true,
        gridcolor: "rgba(0,0,0,0.08)",
      },

      yaxis: {
        title: "",
        showticklabels: false,
      },

      annotations: [
        {
          x: 0,
          y: "Women",
          xref: "x",
          yref: "y",
          text: `<b>${female.LeagueName}</b>`,
          showarrow: false,
          xanchor: "left",
          yshift: 38,
          font: { size: 12, color: "rgba(0,0,0,0.75)" },
        },
        {
          x: 0,
          y: "Men",
          xref: "x",
          yref: "y",
          text: `<b>${male.LeagueName}</b>`,
          showarrow: false,
          xanchor: "left",
          yshift: 38,
          font: { size: 12, color: "rgba(0,0,0,0.75)" },
        },
      ],

      bargap: 0.55,

      legend: {
        orientation: "h",
        x: 0,
        y: -0.18,
        xanchor: "left",
        traceorder: "normal",
        font: {
          size: 12,
        },
      },

      margin: { l: 0, r: 10, t: 35, b: 75 },

      paper_bgcolor: "rgba(0,0,0,0)",
      plot_bgcolor: "rgba(0,0,0,0)",
    };

    Plotly.newPlot("revenueChart", chartData, chartLayout);
  }

  updateRevenuePanel("England");

  document.getElementById("revenueMap").on("plotly_click", function (data) {
    const clickedCountry = data.points[0].text;
    updateRevenuePanel(clickedCountry);
  });
});

// attention gap

// attention gap: injury research trend

d3.csv("researchTrend.csv").then((researchTrend) => {
  researchTrend.forEach((row) => {
    row.Year = parseInt(row.Year);
    row.MaleOnly = parseFloat(row.MaleOnly);
    row.FemaleOnly = parseFloat(row.FemaleOnly);
  });

  const years = researchTrend.map((row) => row.Year);
  const maleValues = researchTrend.map((row) => row.MaleOnly);
  const femaleValues = researchTrend.map((row) => row.FemaleOnly);

  const chartData = [
    {
      x: years,
      y: maleValues,
      name: "Male-only injury studies",
      type: "scatter",
      mode: "lines+markers",
      line: {
        color: "#7b91c4",
        width: 4,
      },
      marker: {
        size: 7,
        color: "#7b91c4",
      },
      hovertemplate:
        "<b>%{x}</b><br>" + "Male-only studies: %{y}" + "<extra></extra>",
    },
    {
      x: years,
      y: femaleValues,
      name: "Female-only injury studies",
      type: "scatter",
      mode: "lines+markers",
      line: {
        color: "#aa72df",
        width: 4,
      },
      marker: {
        size: 7,
        color: "#aa72df",
      },
      hovertemplate:
        "<b>%{x}</b><br>" + "Female-only studies: %{y}" + "<extra></extra>",
    },
  ];

  const initialData = [
    {
      ...chartData[0],
      y: maleValues.map(() => 0),
    },
    {
      ...chartData[1],
      y: femaleValues.map(() => 0),
    },
  ];

  const chartLayout = {
    font: {
      family: "Lora, sans-serif",
      color: "#111",
    },

    title: {
      text: "<b>Football injury research has studied men far more often than women</b>",
      xanchor: "center",
      font: {
        size: 18,
      },
    },

    xaxis: {
      title: "Year",
      range: [1996.5, 2023.5],
      tickmode: "array",
      tickvals: [1997, 2000, 2005, 2010, 2015, 2020, 2023],
      showgrid: false,
      fixedrange: true,
    },

    yaxis: {
      title: "Number of studies",
      range: [0, 95],
      gridcolor: "rgba(0,0,0,0.08)",
      zeroline: false,
      fixedrange: true,
    },

    legend: {
      orientation: "h",
      x: 0,
      y: -0.12,
      xanchor: "left",
      yanchor: "top",
      font: {
        size: 13,
      },
    },

    hoverlabel: {
      bgcolor: "rgba(255,255,255,0.96)",
      bordercolor: "rgba(0,0,0,0)",
      font: {
        family: "Lora, sans-serif",
        size: 13,
        color: "#111",
      },
      align: "left",
    },

    margin: {
      l: 60,
      r: 90,
      t: 70,
      b: 130,
    },

    paper_bgcolor: "rgba(0,0,0,0)",
    plot_bgcolor: "rgba(0,0,0,0)",
  };

  const chartConfig = {
    displayModeBar: false,
    responsive: true,
  };

  let hasAnimated = false;

  function drawResearchChart() {
    if (hasAnimated) return;
    hasAnimated = true;

    const emptyData = [
      {
        ...chartData[0],
        x: [],
        y: [],
      },
      {
        ...chartData[1],
        x: [],
        y: [],
      },
    ];

    Plotly.newPlot(
      "researchTrendChart",
      emptyData,
      chartLayout,
      chartConfig,
    ).then(() => {
      let index = 0;

      const interval = setInterval(() => {
        Plotly.extendTraces(
          "researchTrendChart",
          {
            x: [[years[index]], [years[index]]],
            y: [[maleValues[index]], [femaleValues[index]]],
          },
          [0, 1],
        );

        index++;

        if (index >= years.length) {
          clearInterval(interval);
        }
      }, 45);
    });
  }

  const chartElement = document.getElementById("researchTrendChart");

  if ("IntersectionObserver" in window) {
    const chartObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            drawResearchChart();
            chartObserver.unobserve(chartElement);
          }
        });
      },
      {
        threshold: 0.25,
      },
    );

    chartObserver.observe(chartElement);
  } else {
    drawResearchChart();
  }
});

// physical crisis section

d3.csv("aclData.csv").then((aclData) => {
  aclData.forEach((row) => {
    row.Group = row.Group.trim();
    row.Stage = row.Stage.trim();
    row.Days = parseFloat(row.Days);
  });

  const stages = [
    "Injury",
    "Surgery",
    "Rehab start",
    "Return to training",
    "Return to play",
  ];

  const maleData = aclData.filter((row) => row.Group === "Male");
  const femaleData = aclData.filter((row) => row.Group === "Female");

  const maxDays = d3.max(aclData, (row) => row.Days);

  function getStageData(groupData, stageName) {
    return groupData.find((row) => row.Stage === stageName);
  }

  function drawAclTimeline(stageIndex) {
    const currentStage = stages[stageIndex];

    const maleCurrent = getStageData(maleData, currentStage);
    const femaleCurrent = getStageData(femaleData, currentStage);

    document.getElementById("aclStageTitle").innerText = currentStage;

    document.getElementById("aclStageText").innerText =
      `At this stage, the male pathway reaches around day ${maleCurrent.Days}, while the female pathway reaches around day ${femaleCurrent.Days}.`;

    const delay = femaleCurrent.Days - maleCurrent.Days;

    const chartData = [
      {
        x: maleData.map((row) => row.Days),
        y: maleData.map(() => 2),
        mode: "lines+markers",
        type: "scatter",
        name: "Male",
        line: { color: "#7b91c4", width: 5 },
        marker: { color: "#7b91c4", size: 13 },
        customdata: maleData.map((row) => [row.Stage, row.Description]),
        hovertemplate:
          "<b>%{customdata[0]}</b><br>" +
          "Male pathway: day %{x}<br>" +
          "<span style='color:#777'>%{customdata[1]}</span>" +
          "<extra></extra>",
        showlegend: false,
      },
      {
        x: femaleData.map((row) => row.Days),
        y: femaleData.map(() => 1),
        mode: "lines+markers",
        type: "scatter",
        name: "Female",
        line: { color: "#aa72df", width: 5 },
        marker: { color: "#aa72df", size: 13 },
        customdata: femaleData.map((row) => [row.Stage, row.Description]),
        hovertemplate:
          "<b>%{customdata[0]}</b><br>" +
          "Female pathway: day %{x}<br>" +
          "<span style='color:#777'>%{customdata[1]}</span>" +
          "<extra></extra>",
        showlegend: false,
      },
      {
        x: [maleCurrent.Days],
        y: [2],
        mode: "markers",
        type: "scatter",
        marker: {
          size: 25,
          color: "rgba(255,255,255,0)",
          line: { color: "#7b91c4", width: 4 },
        },
        hoverinfo: "skip",
        showlegend: false,
      },
      {
        x: [femaleCurrent.Days],
        y: [1],
        mode: "markers",
        type: "scatter",
        marker: {
          size: 25,
          color: "rgba(255,255,255,0)",
          line: { color: "#aa72df", width: 4 },
        },
        hoverinfo: "skip",
        showlegend: false,
      },
    ];

    const chartLayout = {
      height: 430,

      font: {
        family: "Lora, sans-serif",
        color: "#111",
      },

      title: {
        text: "<b>Delayed recovery pathway after ACL injury</b>",
        font: { size: 17 },
      },

      xaxis: {
        title: "Days after injury",
        range: [0, maxDays + 35],
        gridcolor: "rgba(0,0,0,0.08)",
        zeroline: false,
      },

      yaxis: {
        title: "",
        range: [0.55, 2.45],
        tickvals: [2, 1],
        ticktext: ["Male", "Female"],
        showgrid: false,
        zeroline: false,
      },

      shapes: [
        {
          type: "rect",
          x0: maleCurrent.Days,
          x1: femaleCurrent.Days,
          y0: 0.75,
          y1: 2.25,
          fillcolor: "rgba(170, 114, 223, 0.12)",
          line: { width: 0 },
        },
      ],

      annotations: [
        {
          x: (maleCurrent.Days + femaleCurrent.Days) / 2,
          y: 1.5,
          text:
            stageIndex === 0
              ? "<b>Starting point</b>"
              : `<b>${delay} days delay</b>`,
          showarrow: false,
          font: {
            size: 15,
            color: "#111",
          },
          borderpad: 6,
        },
      ],

      hoverlabel: {
        bgcolor: "rgba(255,255,255,0.96)",
        bordercolor: "rgba(0,0,0,0)",
        font: {
          family: "Inter, sans-serif",
          size: 13,
          color: "#111",
        },
        align: "left",
      },

      paper_bgcolor: "rgba(0,0,0,0)",
      plot_bgcolor: "rgba(0,0,0,0)",

      margin: { l: 70, r: 30, t: 70, b: 70 },

      showlegend: false,
    };

    Plotly.newPlot("aclTimeline", chartData, chartLayout, {
      displayModeBar: false,
      responsive: true,
    });
  }

  drawAclTimeline(0);

  document.getElementById("aclSlider").addEventListener("input", function () {
    drawAclTimeline(parseInt(this.value));
  });
});

// hope section



d3.csv("attendanceData.csv").then((attendanceData) => {
  attendanceData.forEach((row) => {
    row.Year = parseInt(row.Year);
    row.Attendance = parseInt(row.Attendance);
  });

  const totalSeats = 340;
  const columns = 34;
  const maxAttendance = d3.max(attendanceData, (row) => row.Attendance);

  const seatGrid = document.getElementById("seatGrid");
  seatGrid.innerHTML = "";

  for (let i = 0; i < totalSeats; i++) {
    const seat = document.createElement("div");
    seat.classList.add("seat");
    seatGrid.appendChild(seat);
  }

  const allSeats = Array.from(document.querySelectorAll(".seat"));

  // Light up from the centre outward, rather than filling like a booking chart.
  const rows = Math.ceil(totalSeats / columns);
  const centerCol = (columns - 1) / 2;
  const centerRow = (rows - 1) / 2;

  const seatOrder = allSeats
    .map((seat, index) => {
      const col = index % columns;
      const row = Math.floor(index / columns);

      const distanceFromCenter = Math.sqrt(
        Math.pow(col - centerCol, 2) + Math.pow(row - centerRow, 2)
      );

      // tiny deterministic variation so the lighting feels more organic
      const variation = (index % 7) * 0.08;

      return {
        seat,
        order: distanceFromCenter + variation,
      };
    })
    .sort((a, b) => a.order - b.order);

  const slider = document.getElementById("attendanceSlider");
  slider.min = 0;
  slider.max = attendanceData.length - 1;
  slider.value = 0;

  function updateAttendance(index) {
    const current = attendanceData[index];

    document.getElementById("attendanceYear").innerText = current.Year;
    document.getElementById("attendanceEvent").innerText = current.Event;
    document.getElementById("attendanceNumber").innerText =
      `${current.Attendance.toLocaleString()} spectators`;

    const activeSeats = Math.floor(
      (current.Attendance / maxAttendance) * totalSeats
    );

    seatOrder.forEach((item, seatIndex) => {
      if (seatIndex < activeSeats) {
        item.seat.classList.add("active");
      } else {
        item.seat.classList.remove("active");
      }
    });
  }

  updateAttendance(0);

  slider.addEventListener("input", function () {
    updateAttendance(parseInt(this.value));
  });
});