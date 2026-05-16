(function () {
  "use strict";

  var STORAGE_KEY = "pocScaleManager.v1";
  var STORAGE_VERSION = 2;
  var API_DATA_URL = "/api/data";
  var serverStorageAvailable = false;

  var stages = [
    { key: "intake", label: "Idea Intake", className: "stage-intake" },
    { key: "approved", label: "Approved", className: "stage-approved" },
    { key: "pilot", label: "Limited Pilot", className: "stage-pilot" },
    { key: "roi", label: "ROI Review", className: "stage-roi" },
    { key: "readiness", label: "Scale Readiness", className: "stage-readiness" },
    { key: "handoff", label: "Delivery Handoff", className: "stage-handoff" },
    { key: "scaled", label: "Scaled", className: "stage-scaled" },
    { key: "stopped", label: "Stopped", className: "stage-stopped" }
  ];

  var decisionClasses = {
    Go: "decision-go",
    Improve: "decision-improve",
    Stop: "decision-stop",
    Scale: "decision-scale",
    Pending: "decision-improve"
  };

  var state = {
    pocs: [],
    savedAt: "",
    activeView: "dashboard"
  };

  var elements = {};

  function demoData() {
    return [
      {
        id: createId(),
        name: "Clinic Queue Optimizer",
        area: "Operations",
        businessOwner: "Aarav Mehta",
        sponsor: "Operations VP",
        techOwner: "Platform Team",
        deliveryTeam: "Clinic Ops Delivery",
        targetUsers: "Front desk and clinic managers",
        pilotScope: "Two clinics for four weeks",
        problem: "Long patient queue time creates delays, manual follow-ups, and poor clinic experience.",
        valueHypothesis: "Reduce wait time and improve staff scheduling decisions using historical arrival and service patterns.",
        successMetric: "Reduce average waiting time by 20%",
        stage: "pilot",
        decision: "Go",
        decisionNotes: "Pilot approved with two clinics. Need stronger staff training notes before scale.",
        roi: 85000,
        adoption: 68,
        satisfaction: 4.2,
        timeSaved: 240,
        qualityImpact: 18,
        cycleDays: 35,
        createdAt: "2026-05-01"
      },
      {
        id: createId(),
        name: "Revenue Leakage Detector",
        area: "Finance",
        businessOwner: "Neha Kapoor",
        sponsor: "CFO Office",
        techOwner: "Data Engineering",
        deliveryTeam: "Revenue Cycle Delivery",
        targetUsers: "Billing analysts and finance managers",
        pilotScope: "One billing region and three claim categories",
        problem: "Manual claim checks miss small leakage patterns that become large revenue gaps.",
        valueHypothesis: "Detect leakage patterns earlier and recover missed revenue before month-end close.",
        successMetric: "Identify at least 3 high-confidence leakage patterns",
        stage: "roi",
        decision: "Improve",
        decisionNotes: "ROI is strong, but false positives need to be reduced before scale.",
        roi: 145000,
        adoption: 54,
        satisfaction: 3.8,
        timeSaved: 160,
        qualityImpact: 26,
        cycleDays: 42,
        createdAt: "2026-04-20"
      },
      {
        id: createId(),
        name: "Discharge Summary Assistant",
        area: "Clinical Quality",
        businessOwner: "Dr. Isha Rao",
        sponsor: "Chief Medical Office",
        techOwner: "AI Solutions",
        deliveryTeam: "Clinical Apps Delivery",
        targetUsers: "Physicians and clinical coordinators",
        pilotScope: "One specialty department",
        problem: "Clinical teams spend too much time preparing discharge summaries after patient visits.",
        valueHypothesis: "Draft structured discharge summaries and reduce manual documentation time.",
        successMetric: "Reduce documentation time by 30%",
        stage: "readiness",
        decision: "Go",
        decisionNotes: "Clinical value validated. Security review and model monitoring plan must be completed.",
        roi: 110000,
        adoption: 72,
        satisfaction: 4.5,
        timeSaved: 310,
        qualityImpact: 22,
        cycleDays: 50,
        createdAt: "2026-04-06"
      },
      {
        id: createId(),
        name: "Claims Triage Automation",
        area: "Claims",
        businessOwner: "Rohan Shah",
        sponsor: "Claims Director",
        techOwner: "Automation CoE",
        deliveryTeam: "Claims Delivery",
        targetUsers: "Claims processors",
        pilotScope: "One queue and two exception types",
        problem: "High-volume claims queues need faster routing and cleaner exception handling.",
        valueHypothesis: "Automate low-risk triage and let analysts focus on complex exceptions.",
        successMetric: "Auto-triage 35% of eligible claims",
        stage: "handoff",
        decision: "Scale",
        decisionNotes: "Ready for phased rollout. Delivery team needs support runbook and exception dashboard.",
        roi: 220000,
        adoption: 81,
        satisfaction: 4.4,
        timeSaved: 420,
        qualityImpact: 31,
        cycleDays: 65,
        createdAt: "2026-03-18"
      },
      {
        id: createId(),
        name: "No-show Risk Predictor",
        area: "Patient Access",
        businessOwner: "Maya Nair",
        sponsor: "Patient Access Lead",
        techOwner: "Analytics Team",
        deliveryTeam: "Access Delivery",
        targetUsers: "Scheduling teams",
        pilotScope: "Three clinic locations",
        problem: "Appointment no-shows reduce slot utilization and delay access for patients.",
        valueHypothesis: "Predict high-risk appointments and trigger targeted reminders.",
        successMetric: "Reduce no-shows by 12%",
        stage: "scaled",
        decision: "Scale",
        decisionNotes: "Scaled after pilot met adoption and no-show reduction targets.",
        roi: 185000,
        adoption: 88,
        satisfaction: 4.6,
        timeSaved: 280,
        qualityImpact: 17,
        cycleDays: 58,
        createdAt: "2026-02-10"
      },
      {
        id: createId(),
        name: "Voice Notes Classifier",
        area: "Support",
        businessOwner: "Karan Malhotra",
        sponsor: "Support Operations",
        techOwner: "AI Solutions",
        deliveryTeam: "Support Delivery",
        targetUsers: "Support analysts",
        pilotScope: "Small support sample set",
        problem: "Voice notes are difficult to classify consistently and create manual review load.",
        valueHypothesis: "Classify calls by intent and urgency to speed up support workflows.",
        successMetric: "Classify 80% of notes with acceptable precision",
        stage: "stopped",
        decision: "Stop",
        decisionNotes: "Stopped because pilot data quality was not enough for reliable classification.",
        roi: 0,
        adoption: 22,
        satisfaction: 2.7,
        timeSaved: 0,
        qualityImpact: 4,
        cycleDays: 21,
        createdAt: "2026-03-05"
      }
    ];
  }

  function init() {
    cacheElements();
    loadState();
    bindEvents();
    fillStaticSelects();
    renderAll();
    loadFromFileStorage();
  }

  function cacheElements() {
    elements.viewTitle = document.getElementById("viewTitle");
    elements.summaryCards = document.getElementById("summaryCards");
    elements.portfolioTable = document.getElementById("portfolioTable");
    elements.riskList = document.getElementById("riskList");
    elements.dashboardSearch = document.getElementById("dashboardSearch");
    elements.pocForm = document.getElementById("pocForm");
    elements.stageFilter = document.getElementById("stageFilter");
    elements.pipelineSearch = document.getElementById("pipelineSearch");
    elements.kanbanBoard = document.getElementById("kanbanBoard");
    elements.metricsForm = document.getElementById("metricsForm");
    elements.metricPocSelect = document.getElementById("metricPocSelect");
    elements.scorecardList = document.getElementById("scorecardList");
    elements.decisionForm = document.getElementById("decisionForm");
    elements.decisionPocSelect = document.getElementById("decisionPocSelect");
    elements.decisionStageSelect = document.getElementById("decisionStageSelect");
    elements.handoffPocSelect = document.getElementById("handoffPocSelect");
    elements.handoffOutput = document.getElementById("handoffOutput");
    elements.copyPlaybookButton = document.getElementById("copyPlaybookButton");
    elements.exportPlaybookButton = document.getElementById("exportPlaybookButton");
    elements.exportPocButton = document.getElementById("exportPocButton");
    elements.saveDataButton = document.getElementById("saveDataButton");
    elements.exportDataButton = document.getElementById("exportDataButton");
    elements.exportFormatSelect = document.getElementById("exportFormatSelect");
    elements.importDataButton = document.getElementById("importDataButton");
    elements.importDataInput = document.getElementById("importDataInput");
    elements.saveStatus = document.getElementById("saveStatus");
    elements.seedButton = document.getElementById("seedButton");
    elements.toast = document.getElementById("toast");
  }

  function loadState() {
    var stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      state.pocs = demoData();
      saveState();
      return;
    }

    try {
      var parsed = JSON.parse(stored);
      state.pocs = Array.isArray(parsed.pocs) ? parsed.pocs : demoData();
      state.savedAt = parsed.savedAt || "";
    } catch (error) {
      state.pocs = demoData();
      saveState();
    }
  }

  function saveState() {
    var options = arguments.length > 0 && arguments[0] ? arguments[0] : {};
    state.savedAt = new Date().toISOString();
    var payload = buildStoragePayload();
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(payload)
    );
    renderSaveStatus();
    if (!options.localOnly) {
      saveStateToFile(payload, Boolean(options.notify), Boolean(options.forceServer));
    }
  }

  function buildStoragePayload() {
    return {
      version: STORAGE_VERSION,
      savedAt: state.savedAt,
      type: "poc-portfolio-data",
      pocs: state.pocs
    };
  }

  function loadFromFileStorage() {
    fetch(API_DATA_URL, { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("File storage API is not available");
        }
        return response.json();
      })
      .then(function (payload) {
        serverStorageAvailable = true;
        var filePocs = payload && Array.isArray(payload.pocs)
          ? payload.pocs.map(normalizeImportedPoc)
          : [];
        var localPocs = state.pocs.map(normalizeImportedPoc);

        if (!filePocs.length) {
          saveState({ forceServer: true });
          return;
        }

        state.pocs = mergePocs(localPocs, filePocs);
        state.savedAt = payload.savedAt || "";
        localStorage.setItem(STORAGE_KEY, JSON.stringify(buildStoragePayload()));
        renderAll();

        if (state.pocs.length > filePocs.length) {
          saveState({ forceServer: true });
          showToast("Merged local data and saved poc_data.json");
        } else {
          showToast("Loaded data from poc_data.json");
        }
      })
      .catch(function () {
        serverStorageAvailable = false;
        renderSaveStatus();
      });
  }

  function saveStateToFile(payload, notify, forceServer) {
    if (!serverStorageAvailable && !forceServer) {
      if (notify) {
        showToast("Saved in browser only. Run server.py to save poc_data.json");
      }
      return;
    }

    fetch(API_DATA_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload),
      keepalive: !notify
    })
      .then(function (response) {
        if (!response.ok) {
          throw new Error("Save failed");
        }
        return response.json();
      })
      .then(function () {
        serverStorageAvailable = true;
        renderSaveStatus();
        if (notify) {
          showToast("Saved to poc_data.json in this folder");
        }
      })
      .catch(function () {
        serverStorageAvailable = false;
        renderSaveStatus();
        if (notify) {
          showToast("Saved in browser only. Start with server.py for folder file save");
        }
      });
  }

  function bindEvents() {
    document.querySelectorAll("[data-view]").forEach(function (button) {
      button.addEventListener("click", function () {
        switchView(button.dataset.view);
      });
    });

    document.querySelectorAll("[data-view-shortcut]").forEach(function (button) {
      button.addEventListener("click", function () {
        switchView(button.dataset.viewShortcut);
      });
    });

    elements.dashboardSearch.addEventListener("input", renderDashboard);
    elements.pipelineSearch.addEventListener("input", renderPipeline);
    elements.stageFilter.addEventListener("change", renderPipeline);

    elements.pocForm.addEventListener("submit", function (event) {
      event.preventDefault();
      createPoc(new FormData(elements.pocForm));
    });

    elements.metricsForm.addEventListener("submit", function (event) {
      event.preventDefault();
      saveMetrics(new FormData(elements.metricsForm));
    });

    elements.metricPocSelect.addEventListener("change", syncMetricForm);

    elements.decisionForm.addEventListener("submit", function (event) {
      event.preventDefault();
      saveDecision(new FormData(elements.decisionForm));
    });

    elements.decisionPocSelect.addEventListener("change", syncDecisionForm);
    elements.handoffPocSelect.addEventListener("change", renderHandoff);
    elements.copyPlaybookButton.addEventListener("click", copyPlaybook);
    elements.exportPlaybookButton.addEventListener("click", exportPlaybook);
    elements.exportPocButton.addEventListener("click", exportSelectedPoc);
    elements.saveDataButton.addEventListener("click", function () {
      saveState({ notify: true, forceServer: true });
    });
    elements.exportDataButton.addEventListener("click", exportPortfolioData);
    elements.importDataButton.addEventListener("click", function () {
      elements.importDataInput.click();
    });
    elements.importDataInput.addEventListener("change", importDataFile);
    window.addEventListener("beforeunload", function () {
      saveState({ localOnly: !serverStorageAvailable });
    });

    elements.seedButton.addEventListener("click", function () {
      var confirmed = window.confirm(
        "Reset Demo Data will replace the current POC portfolio with sample demo records. Continue?"
      );
      if (!confirmed) {
        showToast("Reset cancelled");
        return;
      }
      state.pocs = demoData();
      saveState({ notify: true, forceServer: true });
      renderAll();
      showToast("Demo data reset");
    });
  }

  function fillStaticSelects() {
    clearChildren(elements.stageFilter);
    elements.stageFilter.appendChild(new Option("All stages", "all"));
    stages.forEach(function (stage) {
      elements.stageFilter.appendChild(new Option(stage.label, stage.key));
    });

    clearChildren(elements.decisionStageSelect);
    stages.forEach(function (stage) {
      elements.decisionStageSelect.appendChild(new Option(stage.label, stage.key));
    });
  }

  function switchView(view) {
    state.activeView = view;
    document.querySelectorAll("[data-view]").forEach(function (button) {
      button.classList.toggle("active", button.dataset.view === view);
    });
    document.querySelectorAll("[data-view-panel]").forEach(function (panel) {
      panel.classList.toggle("active", panel.dataset.viewPanel === view);
    });
    elements.viewTitle.textContent = titleForView(view);
    renderAll();
  }

  function titleForView(view) {
    var names = {
      dashboard: "Dashboard",
      intake: "Intake",
      pipeline: "Stage-Gate Pipeline",
      metrics: "ROI/KPI Tracker",
      handoff: "Delivery Handoff"
    };
    return names[view] || "Dashboard";
  }

  function renderAll() {
    renderDashboard();
    renderPipeline();
    renderSelects();
    syncMetricForm();
    syncDecisionForm();
    renderScorecard();
    renderHandoff();
    renderSaveStatus();
  }

  function renderDashboard() {
    renderSummaryCards();
    renderPortfolioTable();
    renderRiskList();
  }

  function renderSummaryCards() {
    var total = state.pocs.length;
    var active = state.pocs.filter(function (poc) {
      return !["scaled", "stopped"].includes(poc.stage);
    }).length;
    var scaled = state.pocs.filter(function (poc) {
      return poc.stage === "scaled";
    }).length;
    var projectedRoi = state.pocs.reduce(function (sum, poc) {
      return poc.stage === "stopped" ? sum : sum + numberValue(poc.roi);
    }, 0);
    var conversion = total ? Math.round((scaled / total) * 100) : 0;
    var avgAdoption = average(
      state.pocs
        .filter(function (poc) {
          return poc.stage !== "stopped";
        })
        .map(function (poc) {
          return numberValue(poc.adoption);
        })
    );

    var cards = [
      { label: "Total POCs", value: total, detail: active + " active in workflow" },
      { label: "Scaled", value: scaled, detail: conversion + "% portfolio conversion" },
      { label: "Projected ROI", value: formatMoney(projectedRoi), detail: "Excludes stopped POCs" },
      { label: "Avg Adoption", value: avgAdoption + "%", detail: "Across active/scaled POCs" }
    ];

    clearChildren(elements.summaryCards);
    cards.forEach(function (card) {
      var article = el("article", "metric-card");
      article.appendChild(el("span", "", card.label));
      article.appendChild(el("strong", "", String(card.value)));
      article.appendChild(el("small", "", card.detail));
      elements.summaryCards.appendChild(article);
    });
  }

  function renderPortfolioTable() {
    var query = elements.dashboardSearch.value.trim().toLowerCase();
    var rows = state.pocs.filter(function (poc) {
      return !query || searchableText(poc).includes(query);
    });

    clearChildren(elements.portfolioTable);
    if (!rows.length) {
      var emptyRow = document.createElement("tr");
      var cell = document.createElement("td");
      cell.colSpan = 6;
      cell.className = "empty-state";
      cell.textContent = "No POCs match the current search.";
      emptyRow.appendChild(cell);
      elements.portfolioTable.appendChild(emptyRow);
      return;
    }

    rows.forEach(function (poc) {
      var row = document.createElement("tr");
      row.appendChild(pocNameCell(poc));
      row.appendChild(cellWithNode(stagePill(poc.stage)));
      row.appendChild(textCell(poc.businessOwner));
      row.appendChild(textCell(formatMoney(numberValue(poc.roi))));
      row.appendChild(textCell(numberValue(poc.adoption) + "%"));
      row.appendChild(cellWithNode(decisionPill(poc.decision)));
      elements.portfolioTable.appendChild(row);
    });
  }

  function renderRiskList() {
    var risks = state.pocs
      .filter(function (poc) {
        return !["scaled", "stopped"].includes(poc.stage);
      })
      .map(function (poc) {
        return {
          poc: poc,
          message: riskMessage(poc)
        };
      })
      .slice(0, 6);

    clearChildren(elements.riskList);
    if (!risks.length) {
      elements.riskList.appendChild(el("div", "empty-state", "No active scale risks right now."));
      return;
    }

    risks.forEach(function (item) {
      var risk = el("div", "risk-item");
      risk.appendChild(el("strong", "", item.poc.name));
      risk.appendChild(el("p", "", item.message));
      elements.riskList.appendChild(risk);
    });
  }

  function riskMessage(poc) {
    if (poc.decision === "Improve") {
      return "Decision is improve. Resolve pilot gaps before moving ahead.";
    }
    if (numberValue(poc.roi) === 0) {
      return "ROI is not validated yet. Add value estimate before scale review.";
    }
    if (numberValue(poc.adoption) < 60) {
      return "Adoption is below 60%. Add user training and feedback actions.";
    }
    if (poc.stage === "handoff") {
      return "Handoff is active. Confirm support model, runbook, and delivery owner.";
    }
    if (poc.stage === "readiness") {
      return "Scale readiness review should cover security, compliance, data, and operations.";
    }
    return "Track pilot evidence and keep decision notes updated.";
  }

  function renderPipeline() {
    var query = elements.pipelineSearch.value.trim().toLowerCase();
    var filter = elements.stageFilter.value || "all";

    clearChildren(elements.kanbanBoard);
    stages.forEach(function (stage) {
      if (filter !== "all" && filter !== stage.key) {
        return;
      }

      var column = el("section", "kanban-column");
      column.appendChild(el("h3", "", stage.label));
      var list = el("div", "kanban-list");
      var pocs = state.pocs.filter(function (poc) {
        return poc.stage === stage.key && (!query || searchableText(poc).includes(query));
      });

      if (!pocs.length) {
        list.appendChild(el("div", "empty-state", "No POCs in this stage."));
      } else {
        pocs.forEach(function (poc) {
          list.appendChild(pocCard(poc));
        });
      }

      column.appendChild(list);
      elements.kanbanBoard.appendChild(column);
    });
  }

  function pocCard(poc) {
    var card = el("article", "poc-card");
    card.appendChild(el("h4", "", poc.name));
    card.appendChild(el("p", "", poc.valueHypothesis));
    card.appendChild(progressBar(readinessScore(poc)));

    var meta = el("p", "", "Owner: " + poc.businessOwner + " | ROI: " + formatMoney(numberValue(poc.roi)));
    card.appendChild(meta);

    var actions = el("div", "poc-card-actions");
    var back = button("Back", "small-action", function () {
      moveStage(poc.id, -1);
    });
    var next = button("Next", "small-action", function () {
      moveStage(poc.id, 1);
    });
    var handoff = button("Open Handoff", "small-action", function () {
      elements.handoffPocSelect.value = poc.id;
      switchView("handoff");
    });

    back.disabled = stageIndex(poc.stage) <= 0 || poc.stage === "stopped";
    next.disabled = poc.stage === "scaled" || poc.stage === "stopped";
    actions.appendChild(back);
    actions.appendChild(next);
    actions.appendChild(handoff);
    card.appendChild(actions);
    return card;
  }

  function renderSelects() {
    var selects = [elements.metricPocSelect, elements.decisionPocSelect, elements.handoffPocSelect];
    selects.forEach(function (select) {
      var current = select.value;
      clearChildren(select);
      state.pocs.forEach(function (poc) {
        select.appendChild(new Option(poc.name, poc.id));
      });
      if (current && state.pocs.some(function (poc) { return poc.id === current; })) {
        select.value = current;
      }
    });
  }

  function syncMetricForm() {
    if (!state.pocs.length) {
      return;
    }

    var poc = findPoc(elements.metricPocSelect.value) || state.pocs[0];
    elements.metricPocSelect.value = poc.id;
    elements.metricsForm.elements.roi.value = numberValue(poc.roi);
    elements.metricsForm.elements.adoption.value = numberValue(poc.adoption);
    elements.metricsForm.elements.satisfaction.value = numberValue(poc.satisfaction);
    elements.metricsForm.elements.timeSaved.value = numberValue(poc.timeSaved);
    elements.metricsForm.elements.qualityImpact.value = numberValue(poc.qualityImpact);
  }

  function syncDecisionForm() {
    if (!state.pocs.length) {
      return;
    }

    var poc = findPoc(elements.decisionPocSelect.value) || state.pocs[0];
    elements.decisionPocSelect.value = poc.id;
    elements.decisionStageSelect.value = poc.stage;
    elements.decisionForm.elements.decision.value = poc.decision || "Pending";
    elements.decisionForm.elements.decisionNotes.value = poc.decisionNotes || "";
  }

  function renderScorecard() {
    clearChildren(elements.scorecardList);
    if (!state.pocs.length) {
      elements.scorecardList.appendChild(el("div", "empty-state", "Create a POC to start tracking scorecards."));
      return;
    }

    state.pocs.forEach(function (poc) {
      var row = el("article", "scorecard-row");
      var title = el("div");
      title.appendChild(el("strong", "poc-title", poc.name));
      title.appendChild(el("span", "poc-subtitle", getStage(poc.stage).label + " | " + poc.decision));

      var bars = el("div", "bar-group");
      bars.appendChild(metricBar("ROI", Math.min(100, Math.round(numberValue(poc.roi) / 2500)), "green"));
      bars.appendChild(metricBar("Adoption", numberValue(poc.adoption), "blue"));
      bars.appendChild(metricBar("Quality", numberValue(poc.qualityImpact), "amber"));

      row.appendChild(title);
      row.appendChild(bars);
      row.appendChild(el("div", "readiness-score", readinessScore(poc) + "%"));
      elements.scorecardList.appendChild(row);
    });
  }

  function renderHandoff() {
    if (!state.pocs.length) {
      elements.handoffOutput.value = "";
      return;
    }

    var poc = findPoc(elements.handoffPocSelect.value) || state.pocs[0];
    elements.handoffPocSelect.value = poc.id;
    elements.handoffOutput.value = buildPlaybook(poc);
  }

  function createPoc(formData) {
    var poc = {
      id: createId(),
      name: formData.get("name").trim(),
      area: formData.get("area").trim(),
      businessOwner: formData.get("businessOwner").trim(),
      sponsor: formData.get("sponsor").trim(),
      techOwner: formData.get("techOwner").trim(),
      deliveryTeam: formData.get("deliveryTeam").trim(),
      targetUsers: formData.get("targetUsers").trim(),
      pilotScope: formData.get("pilotScope").trim(),
      problem: formData.get("problem").trim(),
      valueHypothesis: formData.get("valueHypothesis").trim(),
      successMetric: formData.get("successMetric").trim(),
      stage: "intake",
      decision: "Pending",
      decisionNotes: "New POC submitted. Awaiting stage-gate review.",
      roi: numberValue(formData.get("roi")),
      adoption: numberValue(formData.get("adoption")),
      satisfaction: 0,
      timeSaved: 0,
      qualityImpact: 0,
      cycleDays: numberValue(formData.get("cycleDays")),
      createdAt: new Date().toISOString().slice(0, 10)
    };

    state.pocs.unshift(poc);
    saveState({ notify: true, forceServer: true });
    elements.pocForm.reset();
    renderAll();
    switchView("pipeline");
  }

  function saveMetrics(formData) {
    var poc = findPoc(formData.get("pocId"));
    if (!poc) {
      return;
    }

    poc.roi = numberValue(formData.get("roi"));
    poc.adoption = numberValue(formData.get("adoption"));
    poc.satisfaction = numberValue(formData.get("satisfaction"));
    poc.timeSaved = numberValue(formData.get("timeSaved"));
    poc.qualityImpact = numberValue(formData.get("qualityImpact"));

    saveState();
    renderAll();
    elements.metricPocSelect.value = poc.id;
    showToast("Metrics saved");
  }

  function saveDecision(formData) {
    var poc = findPoc(formData.get("pocId"));
    if (!poc) {
      return;
    }

    poc.stage = formData.get("stage");
    poc.decision = formData.get("decision");
    poc.decisionNotes = formData.get("decisionNotes").trim();

    if (poc.decision === "Stop") {
      poc.stage = "stopped";
    }
    if (poc.decision === "Scale") {
      poc.stage = "scaled";
    }

    saveState();
    renderAll();
    elements.decisionPocSelect.value = poc.id;
    elements.handoffPocSelect.value = poc.id;
    renderHandoff();
    showToast("Decision saved");
  }

  function moveStage(id, delta) {
    var poc = findPoc(id);
    if (!poc) {
      return;
    }

    var current = stageIndex(poc.stage);
    var next = Math.max(0, Math.min(stages.length - 2, current + delta));
    poc.stage = stages[next].key;

    if (poc.stage === "scaled") {
      poc.decision = "Scale";
    } else if (poc.decision === "Scale") {
      poc.decision = "Go";
    } else if (!poc.decision || poc.decision === "Pending") {
      poc.decision = "Go";
    }

    saveState();
    renderAll();
    showToast(poc.name + " moved to " + getStage(poc.stage).label);
  }

  function buildPlaybook(poc) {
    return [
      "POC TO SCALE HANDOFF PLAYBOOK",
      "",
      "1. Business Context",
      "POC Name: " + poc.name,
      "Business Area: " + poc.area,
      "Problem: " + poc.problem,
      "Value Hypothesis: " + poc.valueHypothesis,
      "",
      "2. Ownership",
      "Business Sponsor: " + poc.sponsor,
      "Business Owner: " + poc.businessOwner,
      "Technology Owner: " + poc.techOwner,
      "Delivery Team: " + poc.deliveryTeam,
      "Target Users: " + poc.targetUsers,
      "",
      "3. Pilot Scope and Success Criteria",
      "Pilot Scope: " + poc.pilotScope,
      "Success Metric: " + poc.successMetric,
      "Cycle Time Target: " + numberValue(poc.cycleDays) + " days",
      "",
      "4. ROI and KPI Evidence",
      "ROI Value: " + formatMoney(numberValue(poc.roi)),
      "Adoption: " + numberValue(poc.adoption) + "%",
      "User Satisfaction: " + numberValue(poc.satisfaction) + " / 5",
      "Time Saved: " + numberValue(poc.timeSaved) + " hours/month",
      "Quality Impact: " + numberValue(poc.qualityImpact) + "%",
      "Readiness Score: " + readinessScore(poc) + "%",
      "",
      "5. Current Stage-Gate Status",
      "Stage: " + getStage(poc.stage).label,
      "Decision: " + (poc.decision || "Pending"),
      "Decision Notes: " + (poc.decisionNotes || "No decision notes captured."),
      "",
      "6. Delivery Handoff Checklist",
      "[ ] Confirm architecture and integration approach",
      "[ ] Confirm data source, access, security, and compliance needs",
      "[ ] Confirm support owner and runbook",
      "[ ] Confirm training plan for target users",
      "[ ] Confirm phased rollout plan and rollback approach",
      "[ ] Confirm post-launch KPI tracking at 30 / 60 / 90 days",
      "",
      "7. Recommended Next Action",
      recommendedAction(poc)
    ].join("\n");
  }

  function recommendedAction(poc) {
    if (poc.stage === "stopped") {
      return "Archive learnings and keep the decision log for future idea screening.";
    }
    if (poc.stage === "scaled") {
      return "Track realized value after launch and compare actual ROI with the pilot business case.";
    }
    if (poc.decision === "Improve") {
      return "Close pilot gaps, update success metrics, and rerun the stage-gate review.";
    }
    if (poc.stage === "handoff") {
      return "Complete delivery checklist and start phased rollout ownership transfer.";
    }
    if (poc.stage === "readiness") {
      return "Run scale readiness review for security, compliance, support, data, and operations.";
    }
    return "Continue pilot evidence collection and prepare ROI validation.";
  }

  function copyPlaybook() {
    var text = elements.handoffOutput.value;
    if (!text) {
      return;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast("Playbook copied");
      });
      return;
    }

    elements.handoffOutput.select();
    document.execCommand("copy");
    showToast("Playbook copied");
  }

  function exportPlaybook() {
    var text = elements.handoffOutput.value;
    var poc = findPoc(elements.handoffPocSelect.value);
    if (!text || !poc) {
      return;
    }

    downloadText(safeFileName(poc.name) + "_handoff_playbook.txt", text, "text/plain");
    showToast("Playbook exported");
  }

  function exportSelectedPoc() {
    var poc = findPoc(elements.handoffPocSelect.value);
    if (!poc) {
      return;
    }

    var payload = {
      version: STORAGE_VERSION,
      exportedAt: new Date().toISOString(),
      type: "single-poc",
      poc: poc,
      handoffPlaybook: buildPlaybook(poc)
    };

    downloadText(
      safeFileName(poc.name) + "_poc_details.json",
      JSON.stringify(payload, null, 2),
      "application/json"
    );
    showToast("POC details exported");
  }

  function exportPortfolioData() {
    var format = elements.exportFormatSelect ? elements.exportFormatSelect.value : "json";

    if (format === "doc") {
      exportPortfolioDoc();
      return;
    }

    if (format === "pdf") {
      exportPortfolioPdf();
      return;
    }

    exportPortfolioJson();
  }

  function exportPortfolioJson() {
    saveState({ localOnly: true });
    var payload = {
      version: STORAGE_VERSION,
      exportedAt: new Date().toISOString(),
      type: "poc-portfolio-backup",
      pocs: state.pocs
    };

    downloadText(
      "poc_scale_backup_" + dateStamp() + ".json",
      JSON.stringify(payload, null, 2),
      "application/json"
    );
    showToast("JSON export downloaded");
  }

  function exportPortfolioDoc() {
    saveState({ localOnly: true });
    downloadText(
      "poc_scale_portfolio_" + dateStamp() + ".doc",
      buildPortfolioDocHtml(),
      "application/msword"
    );
    showToast("DOC export downloaded");
  }

  function exportPortfolioPdf() {
    saveState({ localOnly: true });
    downloadText(
      "poc_scale_portfolio_" + dateStamp() + ".pdf",
      buildPortfolioPdf(),
      "application/pdf"
    );
    showToast("PDF export downloaded");
  }

  function buildPortfolioDocHtml() {
    var summary = portfolioSummary();
    var rows = state.pocs.map(function (poc) {
      return [
        "<tr>",
        "<td><strong>" + escapeHtml(poc.name) + "</strong><br><span>" + escapeHtml(poc.area) + "</span></td>",
        "<td>" + escapeHtml(getStage(poc.stage).label) + "</td>",
        "<td>" + escapeHtml(poc.businessOwner) + "</td>",
        "<td>" + escapeHtml(formatMoney(numberValue(poc.roi))) + "</td>",
        "<td>" + numberValue(poc.adoption) + "%</td>",
        "<td>" + escapeHtml(poc.decision || "Pending") + "</td>",
        "<td>" + readinessScore(poc) + "%</td>",
        "</tr>"
      ].join("");
    }).join("");

    return [
      "<!doctype html>",
      "<html>",
      "<head>",
      '<meta charset="utf-8">',
      "<title>POC to Scale Portfolio Report</title>",
      "<style>",
      "body{font-family:Arial,Helvetica,sans-serif;color:#172033;margin:32px;}",
      "h1{color:#1f4e79;margin-bottom:4px;} h2{color:#1f4e79;margin-top:28px;}",
      "p{line-height:1.45;} .problem{background:#fff2cc;border:1px solid #f4b183;padding:12px;}",
      ".summary{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:18px 0;}",
      ".metric{border:1px solid #d8e1ed;padding:10px;background:#f8fafc;}",
      ".metric span{display:block;color:#607089;font-size:12px;text-transform:uppercase;}",
      ".metric strong{font-size:20px;color:#1f4e79;}",
      "table{border-collapse:collapse;width:100%;margin-top:12px;} th{background:#1f4e79;color:white;}",
      "th,td{border:1px solid #d8e1ed;padding:8px;text-align:left;vertical-align:top;} td span{color:#607089;}",
      "</style>",
      "</head>",
      "<body>",
      "<h1>POC to Scale Portfolio Report</h1>",
      "<p>Generated: " + escapeHtml(new Date().toLocaleString()) + "</p>",
      '<div class="problem"><strong>Problem Statement:</strong> Many promising POCs fail to scale due to unclear success metrics, weak ownership, and poor transition to delivery teams.</div>',
      "<h2>Portfolio Summary</h2>",
      '<div class="summary">',
      metricHtml("Total POCs", summary.total),
      metricHtml("Active", summary.active),
      metricHtml("Scaled", summary.scaled),
      metricHtml("Projected ROI", formatMoney(summary.projectedRoi)),
      metricHtml("Avg Adoption", summary.averageAdoption + "%"),
      metricHtml("Stopped", summary.stopped),
      metricHtml("Generated From", "POC Scale Manager"),
      metricHtml("Storage", "poc_data.json"),
      "</div>",
      "<h2>POC Portfolio</h2>",
      "<table>",
      "<thead><tr><th>POC</th><th>Stage</th><th>Owner</th><th>ROI</th><th>Adoption</th><th>Decision</th><th>Readiness</th></tr></thead>",
      "<tbody>",
      rows || '<tr><td colspan="7">No POCs available.</td></tr>',
      "</tbody>",
      "</table>",
      "</body>",
      "</html>"
    ].join("");
  }

  function metricHtml(label, value) {
    return '<div class="metric"><span>' + escapeHtml(label) + "</span><strong>" + escapeHtml(value) + "</strong></div>";
  }

  function buildPortfolioPdf() {
    var lines = buildPortfolioReportLines();
    var pages = paginateLines(lines, 48, 92);
    var objects = [
      "<< /Type /Catalog /Pages 2 0 R >>",
      "",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"
    ];
    var pageObjectIds = [];
    var pageWidth = 612;
    var pageHeight = 792;
    var marginLeft = 46;
    var startY = 742;
    var lineHeight = 14;

    pages.forEach(function (pageLines) {
      var content = ["BT", "/F1 10 Tf", marginLeft + " " + startY + " Td"];
      pageLines.forEach(function (line, index) {
        if (index > 0) {
          content.push("0 -" + lineHeight + " Td");
        }
        content.push("(" + escapePdfText(line) + ") Tj");
      });
      content.push("ET");

      var stream = content.join("\n");
      var contentObjectId = objects.length + 1;
      objects.push("<< /Length " + stream.length + " >>\nstream\n" + stream + "\nendstream");

      var pageObjectId = objects.length + 1;
      pageObjectIds.push(pageObjectId);
      objects.push(
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pageWidth + " " + pageHeight + "] " +
        "/Resources << /Font << /F1 3 0 R >> >> /Contents " + contentObjectId + " 0 R >>"
      );
    });

    objects[1] = "<< /Type /Pages /Kids [" + pageObjectIds.map(function (id) {
      return id + " 0 R";
    }).join(" ") + "] /Count " + pageObjectIds.length + " >>";

    return buildPdfDocument(objects);
  }

  function buildPortfolioReportLines() {
    var summary = portfolioSummary();
    var lines = [
      "POC TO SCALE PORTFOLIO REPORT",
      "Generated: " + new Date().toLocaleString(),
      "",
      "Problem Statement:",
      "Many promising POCs fail to scale due to unclear success metrics, weak ownership, and poor transition to delivery teams.",
      "",
      "Summary:",
      "Total POCs: " + summary.total,
      "Active POCs: " + summary.active,
      "Scaled POCs: " + summary.scaled,
      "Stopped POCs: " + summary.stopped,
      "Projected ROI: " + formatMoney(summary.projectedRoi),
      "Average Adoption: " + summary.averageAdoption + "%",
      "",
      "Portfolio:"
    ];

    if (!state.pocs.length) {
      lines.push("No POCs available.");
      return lines;
    }

    state.pocs.forEach(function (poc, index) {
      lines.push("");
      lines.push((index + 1) + ". " + poc.name);
      lines.push("Stage: " + getStage(poc.stage).label + " | Decision: " + (poc.decision || "Pending") + " | Readiness: " + readinessScore(poc) + "%");
      lines.push("Owner: " + poc.businessOwner + " | Sponsor: " + poc.sponsor + " | Tech Owner: " + poc.techOwner);
      lines.push("ROI: " + formatMoney(numberValue(poc.roi)) + " | Adoption: " + numberValue(poc.adoption) + "% | Satisfaction: " + numberValue(poc.satisfaction) + "/5");
      lines.push("Problem: " + poc.problem);
      lines.push("Success Metric: " + poc.successMetric);
    });

    return lines;
  }

  function portfolioSummary() {
    var total = state.pocs.length;
    var active = state.pocs.filter(function (poc) {
      return !["scaled", "stopped"].includes(poc.stage);
    }).length;
    var scaled = state.pocs.filter(function (poc) {
      return poc.stage === "scaled";
    }).length;
    var stopped = state.pocs.filter(function (poc) {
      return poc.stage === "stopped";
    }).length;
    var projectedRoi = state.pocs.reduce(function (sum, poc) {
      return poc.stage === "stopped" ? sum : sum + numberValue(poc.roi);
    }, 0);
    var averageAdoption = average(state.pocs.map(function (poc) {
      return numberValue(poc.adoption);
    }));

    return {
      total: total,
      active: active,
      scaled: scaled,
      stopped: stopped,
      projectedRoi: projectedRoi,
      averageAdoption: averageAdoption
    };
  }

  function paginateLines(lines, maxLinesPerPage, maxCharsPerLine) {
    var pages = [];
    var page = [];

    lines.forEach(function (line) {
      wrapPlainText(line, maxCharsPerLine).forEach(function (wrappedLine) {
        if (page.length >= maxLinesPerPage) {
          pages.push(page);
          page = [];
        }
        page.push(wrappedLine);
      });
    });

    if (page.length) {
      pages.push(page);
    }

    return pages.length ? pages : [["No POC data available."]];
  }

  function wrapPlainText(text, maxChars) {
    var clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) {
      return [""];
    }

    var words = clean.split(" ");
    var lines = [];
    var current = "";
    words.forEach(function (word) {
      if ((current + " " + word).trim().length > maxChars) {
        if (current) {
          lines.push(current);
        }
        current = word;
      } else {
        current = (current + " " + word).trim();
      }
    });
    if (current) {
      lines.push(current);
    }
    return lines;
  }

  function buildPdfDocument(objects) {
    var pdf = "%PDF-1.4\n";
    var offsets = [0];

    objects.forEach(function (objectBody, index) {
      offsets.push(pdf.length);
      pdf += (index + 1) + " 0 obj\n" + objectBody + "\nendobj\n";
    });

    var xrefOffset = pdf.length;
    pdf += "xref\n0 " + (objects.length + 1) + "\n";
    pdf += "0000000000 65535 f \n";
    for (var i = 1; i < offsets.length; i += 1) {
      pdf += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
    }
    pdf += "trailer\n<< /Size " + (objects.length + 1) + " /Root 1 0 R >>\n";
    pdf += "startxref\n" + xrefOffset + "\n%%EOF";
    return pdf;
  }

  function escapeHtml(value) {
    return String(value === undefined || value === null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapePdfText(value) {
    return String(value === undefined || value === null ? "" : value)
      .replace(/[^\x20-\x7E]/g, "?")
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)");
  }

  function importDataFile(event) {
    var file = event.target.files && event.target.files[0];
    if (!file) {
      return;
    }

    var reader = new FileReader();
    reader.onload = function () {
      try {
        var payload = JSON.parse(String(reader.result || "{}"));
        var importedPocs = extractImportedPocs(payload).map(normalizeImportedPoc);
        if (!importedPocs.length) {
          showToast("No POC data found in file");
          return;
        }

        var replace = window.confirm(
          "Import will replace current POC data with " + importedPocs.length + " POC(s). Continue?"
        );
        if (!replace) {
          showToast("Import cancelled");
          return;
        }

        state.pocs = importedPocs;
        saveState();
        renderAll();
        showToast("Imported " + importedPocs.length + " POC(s)");
      } catch (error) {
        showToast("Import failed: invalid JSON file");
      } finally {
        elements.importDataInput.value = "";
      }
    };
    reader.onerror = function () {
      showToast("Import failed: file could not be read");
      elements.importDataInput.value = "";
    };
    reader.readAsText(file);
  }

  function extractImportedPocs(payload) {
    if (Array.isArray(payload)) {
      return payload;
    }
    if (payload && Array.isArray(payload.pocs)) {
      return payload.pocs;
    }
    if (payload && payload.poc) {
      return [payload.poc];
    }
    return [];
  }

  function mergePocs(primaryPocs, secondaryPocs) {
    var seen = {};
    var merged = [];

    primaryPocs.concat(secondaryPocs).forEach(function (poc) {
      var normalized = normalizeImportedPoc(poc);
      if (seen[normalized.id]) {
        return;
      }
      seen[normalized.id] = true;
      merged.push(normalized);
    });

    return merged;
  }

  function normalizeImportedPoc(raw) {
    raw = raw || {};
    var today = new Date().toISOString().slice(0, 10);
    var stage = getStage(raw.stage || "intake").key;
    var decision = raw.decision || "Pending";

    return {
      id: raw.id || createId(),
      name: textValue(raw.name, "Untitled POC"),
      area: textValue(raw.area, "General"),
      businessOwner: textValue(raw.businessOwner, "Unassigned"),
      sponsor: textValue(raw.sponsor, "Unassigned"),
      techOwner: textValue(raw.techOwner, "Unassigned"),
      deliveryTeam: textValue(raw.deliveryTeam, "Unassigned"),
      targetUsers: textValue(raw.targetUsers, "Target users not defined"),
      pilotScope: textValue(raw.pilotScope, "Pilot scope not defined"),
      problem: textValue(raw.problem, "Problem not defined"),
      valueHypothesis: textValue(raw.valueHypothesis, "Value hypothesis not defined"),
      successMetric: textValue(raw.successMetric, "Success metric not defined"),
      stage: stage,
      decision: decision,
      decisionNotes: textValue(raw.decisionNotes, "Imported POC. Decision notes not defined."),
      roi: numberValue(raw.roi),
      adoption: numberValue(raw.adoption),
      satisfaction: numberValue(raw.satisfaction),
      timeSaved: numberValue(raw.timeSaved),
      qualityImpact: numberValue(raw.qualityImpact),
      cycleDays: numberValue(raw.cycleDays) || 30,
      createdAt: raw.createdAt || today
    };
  }

  function renderSaveStatus() {
    if (!elements.saveStatus) {
      return;
    }

    if (!state.savedAt) {
      elements.saveStatus.textContent = "Not saved yet";
      return;
    }

    var savedDate = new Date(state.savedAt);
    if (Number.isNaN(savedDate.getTime())) {
      elements.saveStatus.textContent = serverStorageAvailable ? "Saved to poc_data.json" : "Saved in browser";
      return;
    }

    elements.saveStatus.textContent =
      (serverStorageAvailable ? "File saved " : "Browser saved ") + savedDate.toLocaleString();
  }

  function downloadText(fileName, text, mimeType) {
    var blob = new Blob([text], { type: mimeType });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function pocNameCell(poc) {
    var cell = document.createElement("td");
    cell.appendChild(el("span", "poc-title", poc.name));
    cell.appendChild(el("span", "poc-subtitle", poc.area + " | " + poc.successMetric));
    return cell;
  }

  function textCell(value) {
    var td = document.createElement("td");
    td.textContent = value;
    return td;
  }

  function cellWithNode(node) {
    var td = document.createElement("td");
    td.appendChild(node);
    return td;
  }

  function stagePill(stageKey) {
    var stage = getStage(stageKey);
    return el("span", "status-pill " + stage.className, stage.label);
  }

  function decisionPill(decision) {
    var label = decision || "Pending";
    return el("span", "decision-pill " + (decisionClasses[label] || "decision-improve"), label);
  }

  function progressBar(value) {
    var progress = el("div", "progress");
    var fill = document.createElement("span");
    fill.style.width = clamp(value, 0, 100) + "%";
    progress.appendChild(fill);
    return progress;
  }

  function metricBar(label, value, colorClass) {
    var line = el("div", "bar-line");
    var name = el("span", "", label);
    var track = el("div", "bar-track");
    var fill = el("div", "bar-fill " + colorClass);
    fill.style.width = clamp(value, 0, 100) + "%";
    track.appendChild(fill);
    line.appendChild(name);
    line.appendChild(track);
    line.appendChild(el("span", "", clamp(value, 0, 100) + "%"));
    return line;
  }

  function readinessScore(poc) {
    var score = 0;
    score += stageIndex(poc.stage) * 10;
    score += Math.min(25, Math.round(numberValue(poc.roi) / 10000));
    score += Math.min(25, Math.round(numberValue(poc.adoption) / 4));
    score += Math.min(15, Math.round(numberValue(poc.satisfaction) * 3));
    if (poc.decision === "Scale") {
      score += 12;
    } else if (poc.decision === "Go") {
      score += 7;
    } else if (poc.decision === "Improve") {
      score += 3;
    }
    if (poc.stage === "stopped") {
      return 15;
    }
    if (poc.stage === "scaled") {
      return Math.max(88, clamp(score, 0, 100));
    }
    return clamp(score, 0, 100);
  }

  function getStage(stageKey) {
    return stages.find(function (stage) {
      return stage.key === stageKey;
    }) || stages[0];
  }

  function stageIndex(stageKey) {
    return stages.findIndex(function (stage) {
      return stage.key === stageKey;
    });
  }

  function findPoc(id) {
    return state.pocs.find(function (poc) {
      return poc.id === id;
    });
  }

  function searchableText(poc) {
    return [
      poc.name,
      poc.area,
      poc.businessOwner,
      poc.sponsor,
      poc.techOwner,
      poc.deliveryTeam,
      poc.targetUsers,
      poc.problem,
      poc.valueHypothesis,
      poc.successMetric,
      poc.stage,
      poc.decision
    ]
      .join(" ")
      .toLowerCase();
  }

  function numberValue(value) {
    var number = Number(value);
    return Number.isFinite(number) ? number : 0;
  }

  function average(values) {
    var valid = values.filter(function (value) {
      return Number.isFinite(value);
    });
    if (!valid.length) {
      return 0;
    }
    var total = valid.reduce(function (sum, value) {
      return sum + value;
    }, 0);
    return Math.round(total / valid.length);
  }

  function formatMoney(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0
    }).format(value);
  }

  function createId() {
    if (window.crypto && window.crypto.randomUUID) {
      return window.crypto.randomUUID();
    }
    return "poc-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  }

  function safeFileName(value) {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  }

  function textValue(value, fallback) {
    var text = String(value || "").trim();
    return text || fallback;
  }

  function dateStamp() {
    return new Date().toISOString().slice(0, 10);
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, Math.round(numberValue(value))));
  }

  function clearChildren(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    if (text !== undefined) {
      node.textContent = text;
    }
    return node;
  }

  function button(text, className, handler) {
    var node = document.createElement("button");
    node.type = "button";
    node.className = className;
    node.textContent = text;
    node.addEventListener("click", handler);
    return node;
  }

  function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add("show");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(function () {
      elements.toast.classList.remove("show");
    }, 2200);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
