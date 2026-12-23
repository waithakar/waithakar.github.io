/*
  CONTENT FILE
  Everything on the site is built from this one file. Edit the words here and
  refresh the page. You never need to touch the other files to add or change content.

  How it works
  Each block inside "stations" is one machine on the shop floor AND one section
  on the page. The crane visits them in the order they appear here.
  To add a project or a whole new section, copy a block, paste it where you want
  it in the list, and change the words. See README.md for the full field list.

  Rules of thumb
  1. Every block needs: id, group, station, machine, title.
  2. Leave out any field you do not need. Empty sections are skipped.
  3. Keep the commas between blocks and between items in a list.
  4. Text can include simple HTML such as <a href="...">a link</a> or <em>words</em>.
*/

window.SITE = {
  name: "Isaac Waithaka",
  role: "Mechanical engineering senior, University of Washington Tacoma",
  intro: "I design parts, check them by hand and with FEA, then build them, measure them, and sometimes teach them to drive.",
  goal: "Looking for a summer 2027 internship or a new graduate mechanical engineering role starting June 2027.",
  email: "issaka25473@gmail.com",
  links: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/isaac-waithaka" },
    { label: "GitHub", url: "https://github.com/waithakar" }
  ],

  // The resume button. Replace the PDF in the assets folder to update it.
  // resume.html builds the same page from the "sheet" block at the bottom of this file.
  resume: "assets/Isaac_Waithaka_Resume.pdf",

  // Optional: a photo of you for the About section, for example "assets/isaac.jpg"
  photo: "",

  // The title block next to your name. Add or remove rows freely.
  facts: [
    ["Degree", "B.S. Mechanical Engineering"],
    ["Graduates", "June 2027"],
    ["School", "University of Washington Tacoma"],
    ["GPA", "3.76"],
    ["Based in", "Tacoma, WA"],
    ["Relocation", "Open"]
  ],

  // Footer title block. Bump the revision letter when you make a big update.
  revision: "E, December 2026",
  footnote: "Figures are from my course reports and team repositories. The 3D shop and the interactive labs on this page were built with AI assistance (Claude).",

  stations: [

    /* ===================== PROJECTS ===================== */

    {
      id: "capstone",
      group: "Projects",
      station: "Capstone",
      machine: "gantry",
      tag: "Senior capstone",
      status: "Design in progress",
      title: "Alder Dam intake gate crane redesign",
      meta: "Team of 4 for Tacoma Public Utilities, with a faculty and an industry advisor, fall 2026 to spring 2027",
      tiles: [
        ["50 MW", "Alder Dam hydro plant, Tacoma Power"],
        ["3", "machinery systems: trolley, hoist, travel drive"],
        ["2027", "final design and small scale prototype"]
      ],
      text: [
        "Tacoma Power's Alder Dam on the Nisqually River uses a crane to raise and lower its intake gates. Our senior design team is redesigning the crane's trolley, hoist, and travel drive machinery as a plug and play replacement.",
        "We review the current machinery arrangement, give Tacoma Public Utilities alternative solutions to review, then prepare drawings, calculations, and analysis for the selected design and build a small scale prototype."
      ],
      listTitle: "My part so far",
      list: [
        "Working the hoist calculations: motor horsepower, gear reducer, wire rope, and rope drum.",
        "Testing whether our industry advisor's SolidWorks weldment library works for the trolley's structural frame layout."
      ],
      lab: "hoist",
      note: "The SolidWorks model and drawings go up here once the design is final in 2027. The crane at the top of this page is a nod to this project.",
      specs: [
        ["Site", "Alder Dam, 50 MW hydro plant (Tacoma Power)"],
        ["Hoist design", "Horsepower, motor, gear reduction and reducer, wire rope, rope drum"],
        ["Trolley design", "Frame and travel drive machinery"],
        ["Deliverables", "Drawings, calculations, analysis, small scale prototype"],
        ["Timeline", "Fall 2026 to spring 2027"]
      ]
    },

    {
      id: "robot",
      group: "Projects",
      station: "Cube robot",
      machine: "robot",
      tag: "TME 441",
      title: "A robot that finds, lifts, carries, and flips cubes on its own",
      meta: "Mechatronics, team of 3 with Nestor Castro and Mark Medina, fall 2026. I co-developed the main robot code and wrote the Bluetooth driving code.",
      tiles: [
        ["3 of 3", "cubes cleared, up from 1 of 3 earlier the same day"],
        ["0.3°", "heading error over 150 cm, down from about 4°"],
        ["0.8°", "mean aim error over 12 tags"],
        ["40 ms", "wheel speed rise time from rest to 800 ticks/s, down from 250"]
      ],
      text: [
        "Two to four tagged cubes sit in a 150 x 150 cm pen. The robot has to find each one with a camera, pick it up, carry it past the nearest wall, turn it upside down, and drive back to where it started, with nobody touching it.",
        "It runs on an Arduino Mega with encoder wheels, a HuskyLens camera, sonar, and a 3D printed forklift that uses a string spool to lift and a rack and pinion jaw to grip."
      ],
      lab: "mission",
      list: [
        "The first full mission cleared one cube of three. We fixed missed detections by scanning while turning, reset the list of finished tags before each run, and added limited retries. The next version cleared all three and came home about 10 cm off.",
        "Added feedforward to the wheel speed controller from motor test data (R squared 0.97), then a speed ramp and heading hold so the robot drives straight.",
        "Calibrated a pinhole camera model so one AprilTag gives range, heading, and how far the cube is turned.",
        "Flips the cube without spinning it in the air: ledges raise one edge past 45 degrees and gravity finishes the tip. Twice makes it upside down.",
        "Bluetooth driving over UART at 115200 baud: a non blocking loop, a 300 ms release timeout, and a 10 second safety stop. The team also loaded new code wirelessly."
      ],
      note: "Built on starter code from our instructor, Dr. Matthew Ford, with AI assistance. Code: <a href=\"https://github.com/waithakar/tme441-milestone-4\">autonomous mission</a>, <a href=\"https://github.com/waithakar/tme441-milestone-3\">forklift</a>, <a href=\"https://github.com/waithakar/HC-05_Bluetoothmodule\">Bluetooth driving</a>.",
      specs: [
        ["Controller", "Arduino Mega 2560, C++ in five modules"],
        ["Sensing", "HuskyLens 2 camera, HC-SR04 sonar, wheel encoders"],
        ["Position", "Dead reckoning every 20 ms, 64.96 ticks/cm"],
        ["Lift", "28BYJ-48 stepper, string spool, 120 mm carry height"],
        ["Gripper", "SG90 servo, rack and pinion jaws"],
        ["Final test", "Dec 14, 2026: two rotated cubes, all stages successful"]
      ],
      figures: [
        { video: "assets/robot-demo.mp4", poster: "assets/robot-demo-poster.jpg", alt: "Time lapse of the robot clearing cubes from the taped pen", caption: "Development test on December 10, 2026, time lapse, no sound." },
        { src: "assets/robot-side.jpg", alt: "Side view of the robot: acrylic chassis, large wheels, wiring, and brown printed mast", caption: "Side: chassis, Mega, and printed mast.", half: true, cover: true },
        { src: "assets/robot-front.jpg", alt: "Front view of the forklift with string spool, carriage, and jaws", caption: "Front: spool, carriage, and jaws.", half: true, cover: true },
        { src: "assets/robot-top.jpg", alt: "Top view of the robot with the Arduino Mega, breadboard, and camera", caption: "Top: Mega, breadboard, and camera.", half: true, cover: true },
        { src: "assets/robot-hc05.jpg", alt: "HC-05 Bluetooth module mounted under the chassis", caption: "HC-05 module for wireless driving and uploads.", half: true, cover: true }
      ],
      diagramsTitle: "How it works, in six drawings",
      diagramsNote: "Redrawn from our team's milestone 3 and 4 reports. Tap one to enlarge it.",
      diagrams: ["mission", "search", "align", "tip", "spool", "grip"]
    },

    {
      id: "hook",
      group: "Projects",
      station: "Lift hook",
      machine: "hook",
      tag: "TME 341",
      title: "Patient lift hook: design, hand calculations, and FEA",
      meta: "Mechanical Design I, team of 4, winter 2026",
      tiles: [
        ["38%", "lighter, 0.29 to 0.18 lbm"],
        ["2.03", "safety factor, 2.0 required"],
        ["17,325", "lbf/in stiffness, 1,000 required"],
        ["10.7%", "gap between hand calculation and FEA"]
      ],
      text: [
        "The hook is the load path between a patient lift's boom and the sling, hung between two 0.5 in pins 4 in apart. It had to carry 500 lbf with a safety factor of 2 and stay stiffer than 1,000 lbf/in, cut from 0.25 in nylon, aluminum, or acrylic plate."
      ],
      story: {
        title: "From notebook to final shape",
        intro: "The first three steps are photos of our team's notebook pages.",
        steps: [
          { src: "assets/hook-sketch-cut.jpg", alt: "Hand sketch of the lower half of the hook, cut at mid height, with the 500 lb load, the internal forces, and the depth h marked", title: "Cut it where it works hardest", text: "The load line runs 1 in from the inner edge, so the cut section carries a pull and a bending moment together." },
          { src: "assets/hook-sketch-section.jpg", alt: "Hand sketch of the hook's 0.5 inch thick cross section showing tension on the inner edge and compression on the outer edge", title: "Find the worst edge", text: "Pull and bending add up on the inner edge and partly cancel on the outer one. The inner edge sets the design." },
          { src: "assets/hook-notebook.jpg", alt: "Notebook page of hand calculations ending with h equals 0.6129 inches from MATLAB", title: "Write it with one unknown", text: "Stress goes in terms of the section depth h, set equal to 22.5 ksi, which is half the yield strength." },
          { src: "assets/hook-matlab-h.jpg", alt: "MATLAB plot of the stress function crossing zero at h equals 0.613 inches", title: "Solve for the depth", text: "A MATLAB root finder gives h = 0.613 in, the smallest depth that meets the limit by hand calculation." },
          { src: "assets/hook-mesh.jpg", alt: "SolidWorks mesh of the hook with a hinge fixture at the top hole and the load on the lower seat", title: "Check it with FEA", text: "Hinged at the top hole, 500 lbf on the seat. FEA read 24.9 ksi against 22.5 by hand, 10.7% higher, so h went up to 0.67 in." },
          { src: "assets/hook-fea-stress.jpg", alt: "Von Mises stress plot of the final hook under 500 lbf", title: "Confirm the final shape", text: "Peak stress drops to 22.12 ksi, still on the inner curve where the hand calculation put it. Safety factor 2.03." }
        ]
      },
      lab: "hook",
      part: {
        name: "hook",
        still: "assets/hook-iso.jpg",
        alt: "3D model of the final lift hook",
        caption: "The final hook, 5.07 in tall, rebuilt from our dimensioned drawing and shown as two 0.25 in plates. Drag to turn it."
      },
      list: [
        "Treated the critical section as a tie plus a beam in bending and solved for its depth with a MATLAB root finder (h = 0.613 in).",
        "Ran the same geometry in SolidWorks Simulation: 24.9 ksi against 22.5 ksi by hand, a 10.7% gap we traced to the curved, irregular section. Raised h to 0.67 in to keep the safety factor.",
        "Removed material from low stress regions across four concepts, then looked at how waterjet tolerance, cut edge quality, and nesting on 1/4 in 6061 plate would affect a real part."
      ],
      note: "These numbers come from hand calculations and FEA. The hook was not load tested, so a physical pull test is the next step.",
      specs: [
        ["Safety factor (von Mises)", "2.03 (2.0 required)"],
        ["Yield strength used", "45 ksi, 6061-T6, from the report"],
        ["Peak stress at 500 lbf", "22.12 ksi (FEA)"],
        ["Stiffness", "17,325 lbf/in (1,000 required)"],
        ["Mass", "0.18 lbm, down 38% from 0.29"],
        ["Hand calculation vs FEA", "10.7% difference"],
        ["Estimated unit cost", "$0.18"]
      ],
      figures: [
        {
          images: [
            { src: "assets/hook-concept-1.jpg", alt: "Concept 1: rectangular baseline hook shape" },
            { src: "assets/hook-concept-2.jpg", alt: "Concept 2: hook fitted to the design area" },
            { src: "assets/hook-concept-3.jpg", alt: "Concept 3: filleted hook with reinforced pin holes" },
            { src: "assets/hook-concept-4.jpg", alt: "Concept 4: tapered hook, deepest at mid length" }
          ],
          caption: "Team concepts 1 to 4. Concept 4 tapers so the section is deepest where the moment peaks."
        },
        { src: "assets/hook-drawing.jpg", alt: "Dimensioned front and side views of the final hook", caption: "Final design, 0.50 in thick.", half: true },
        { src: "assets/hook-displacement.jpg", alt: "Displacement plot of the final hook under 500 lbf", caption: "Vertical displacement at 500 lbf, used for the stiffness check.", half: true }
      ]
    },

    {
      id: "gearbox",
      group: "Projects",
      station: "Gearbox",
      machine: "gearbox",
      tag: "TME 342",
      title: "Planetary gearbox for a robotic elbow",
      meta: "Mechanical Design II, team of 9 in three sub teams. I led the three person gear team.",
      tiles: [
        ["80:1", "reduction over 3 stages"],
        ["100 W", "input at 4,000 RPM"],
        ["±0.1 mm", "backlash, set by tolerance study"],
        ["5 in", "cube envelope"]
      ],
      text: [
        "A three stage planetary gearbox for a robotic elbow joint, driven by a 100 W motor at 4,000 RPM and packed into a 5 x 5 x 5 in envelope."
      ],
      lab: "gears",
      list: [
        "Sized each planetary stage, modeled the gears in SolidWorks, and 3D printed PLA prototypes.",
        "Ran tolerance studies on the printed gears that set ±0.1 mm backlash so the stages meshed in the assembled joint.",
        "Checked bending and contact safety factors to AGMA 2001-D04 in a parametric MATLAB script, comparing PLA with AISI 4140 steel.",
        "Gear dimensions were the reference the shaft and housing teams built around, so our numbers had to be settled first."
      ],
      specs: [
        ["Reduction", "80:1 over 3 stages"],
        ["Input", "100 W at 4,000 RPM"],
        ["Envelope", "5 x 5 x 5 in"],
        ["Gear module", "1.5 mm, FDM printed PLA"],
        ["Backlash", "±0.1 mm, set by tolerance study"],
        ["Rating check", "AGMA 2001-D04, PLA vs AISI 4140"]
      ],
      placeholder: "Photos of the printed gear stages are coming."
    },

    {
      id: "machining",
      group: "Projects",
      station: "Machining",
      machine: "mill",
      tag: "TME 345",
      title: "Machined multitool and plumb bob, inspected to the drawing",
      meta: "Machining, solo",
      tiles: [
        ["28", "features inspected"],
        ["8", "out of tolerance, each traced to a cause"],
        ["0.005 in", "tightest callout, taper runout"],
        ["3", "machines: CNC mill, manual mill, lathe"]
      ],
      text: [
        "A three part aluminum multitool (jaw, bottle opener arm, slotted driver arm) cut on CNC and manual mills and joined with press fit pins, and a steel plumb bob turned on a lathe with a 30 degree taper and a tapped 3/8-16 UNC blind hole."
      ],
      lab: "inspection",
      list: [
        "Inspected 28 features with calipers, micrometers, gauge pins, and a dial indicator. 8 were out of tolerance.",
        "Traced the flatness and parallelism misses to the mill table setup, and to measuring only at the end, when it was too late for a corrective pass.",
        "For a rebuild: measure after every operation and use a fly cutter on datum faces. For volume: fixture plates and full CNC for the arms, casting for the jaw, and in line measurement."
      ],
      specs: [
        ["Features inspected", "28"],
        ["Out of tolerance", "8"],
        ["Tightest callout", "Plumb bob taper runout, 0.005 in"],
        ["Machines", "CNC mill, manual mill, lathe"]
      ],
      figures: [
        { src: "assets/machining-jaw-drawing.jpg", alt: "Course drawing of the multitool jaw with GD&T callouts", caption: "Course drawing for the jaw. I machined to these callouts." },
        { src: "assets/machining-inspection.jpg", alt: "Inspection sheet with measured values and notes for each feature", caption: "My inspection sheet with measured values and notes." }
      ],
      placeholder: "Photos of the finished multitool and plumb bob are coming."
    },

    {
      id: "acoustic",
      group: "Projects",
      station: "Acoustic",
      machine: "printer",
      tag: "TME 311",
      title: "Hearing 3D print infill in the printer's sound",
      meta: "Computer Modeling, solo",
      tiles: [
        ["315 Hz", "band that takes over at 80% infill"],
        ["44 kHz", "recording rate, 1 m from the printer"],
        ["15 vs 80%", "infill settings compared"]
      ],
      text: [
        "Can a phone microphone tell two print settings apart? I recorded a Bambu A1 printing the same 40 x 20 x 10 mm prism at 15% and 80% infill, from 1 m away at 44 kHz, then compared the two recordings with a Python notebook provided by our instructor."
      ],
      lab: "sound",
      list: [
        "Compared the runs with FFT magnitude spectra, power spectral density, 1/3 octave band levels, and spectrograms.",
        "The 80 to 125 Hz bands stayed strong in both runs. At 80% infill, the 315 Hz band became dominant, consistent with constant back and forth infill motion exciting a mid frequency resonance.",
        "Next step: more trials, and pairing audio with accelerometer data to tie each band to an axis of motion."
      ],
      figures: [
        { src: "assets/acoustic-spectrogram-15.jpg", alt: "Spectrogram of the 15 percent infill print, 80 seconds long, with frequent thin vertical streaks", caption: "15% infill, sound over time. Each vertical streak is a sudden move, such as a travel or a retraction." },
        { src: "assets/acoustic-spectrogram-80.jpg", alt: "Spectrogram of the 80 percent infill print, 43 seconds long, with fewer vertical streaks and steady horizontal bands", caption: "80% infill. Fewer streaks and steadier horizontal bands, because the head spends more time on long infill passes. The two clips differ in length." },
        { src: "assets/acoustic-octave-15.jpg", alt: "One third octave band levels at 15 percent infill", caption: "1/3 octave band levels, 15% infill.", half: true },
        { src: "assets/acoustic-octave-80.jpg", alt: "One third octave band levels at 80 percent infill with a tall 315 hertz band", caption: "80% infill. The 315 Hz band rises to the top.", half: true }
      ]
    },

    {
      id: "flume",
      group: "Projects",
      station: "Flume",
      machine: "flume",
      tag: "TME 332",
      title: "Breakwater shapes in a flow visualization flume",
      meta: "Fluid Mechanics, solo report",
      tiles: [
        ["5", "breakwater shapes, 3D printed"],
        ["6", "flow tests, one shape run both ways up"]
      ],
      text: [
        "Five 3D printed breakwater geometries (semicircular, arc end, quarter circle, bumped, and cut faces) tested one at a time in a dye injected laminar flow flume, mounted in the same place and orientation for a fair comparison."
      ],
      lab: "flume",
      list: [
        "Concave faces formed compact, intense recirculation zones. Bumped and cut faces spread the disturbance along the slope, like the rough armor on rubble mound breakwaters.",
        "Stated the limits plainly: steady laminar flow is not waves, so the next steps are a wave flume, image based wake measurements, and CFD."
      ],
      figures: [
        { cover: true, caption: "Semicircle: flow splits above and below, and swirls inside the curve.", images: [
          { src: "assets/cad-semicircle.jpg", alt: "CAD model of the semicircular breakwater" },
          { src: "assets/flow-semicircle.jpg", alt: "Dye splitting around a yellow semicircular model" }
        ] },
        { cover: true, caption: "Arc end: flow stays attached and turns gradually.", images: [
          { src: "assets/cad-arc.jpg", alt: "CAD model of the arc end breakwater" },
          { src: "assets/flow-arc.jpg", alt: "Dye lines following an arc shaped face" }
        ] },
        { cover: true, caption: "Quarter circle, run both ways up. Flipping it moves the disturbance from the top to the bottom.", images: [
          { src: "assets/cad-quarter.jpg", alt: "CAD model of the quarter circle breakwater" },
          { src: "assets/flow-quarter-top.jpg", alt: "Dye around the quarter circle model with the curve at the top" },
          { src: "assets/flow-quarter-bottom.jpg", alt: "Dye around the quarter circle model with the curve at the bottom" }
        ] },
        { cover: true, caption: "Bumps: small disturbances spread along the face.", images: [
          { src: "assets/cad-bumps.jpg", alt: "CAD model of a sloped breakwater covered in half round bumps" },
          { src: "assets/flow-bumps.jpg", alt: "Dye over a sloped face with bumps" }
        ] },
        { cover: true, caption: "Cut faces: a similar spread, turned downward.", images: [
          { src: "assets/cad-cuts.jpg", alt: "CAD model of a sloped breakwater with rounded cuts" },
          { src: "assets/flow-cuts.jpg", alt: "Dye over a sloped face with rounded cuts" }
        ] }
      ]
    },

    {
      id: "more",
      group: "Projects",
      station: "More work",
      machine: "bench",
      title: "More work",
      meta: "Smaller projects and work in progress",
      cards: [
        { tag: "Marine energy course, summer 2026", title: "Admiralty Inlet tidal array", text: "In a UW Tacoma course supported by the Pacific Marine Energy Center, our team analyzed tidal current data from Admiralty Inlet in Puget Sound and pitched a cross flow turbine array for the site." },
        { tag: "TME 320", title: "Materials testing lab", text: "Tensile, hardness, Charpy impact, and fatigue tests on 1018 steel, 1045 steel, and 6061 aluminum, comparing strength, toughness, and fatigue behavior." },
        { tag: "Personal project", status: "In progress", title: "ESP32 self balancing robot", text: "Comparing PID and ADRC balance control: both modeled in Simulink with sensor noise, center of gravity offset, and disturbance tests, with C++ firmware written in the Arduino IDE." }
      ]
    },

    /* ===================== EDUCATION ===================== */

    {
      id: "education",
      group: "Education",
      station: "Education",
      machine: "desk",
      title: "Education",
      tiles: [
        ["3.76", "GPA"],
        ["June 2027", "expected graduation"]
      ],
      entries: [
        {
          when: "Expected June 2027",
          title: "B.S. Mechanical Engineering",
          org: "University of Washington Tacoma",
          text: "GPA 3.76. Member of the UWT Engineering Club.",
          list: [
            "Relevant coursework: Mechanical Design I and II, Materials Science, Fluid Mechanics, Thermodynamics, Heat Transfer, Power Plant Systems, Mechatronics, Computer Modeling, Machining",
            "Topics covered: bolted joints and fasteners, thin wall pressure vessels, pumps, piping, and heat exchangers, fuel cells and electrolysis"
          ]
        },
        {
          when: "June 2024",
          title: "A.S. Mechanical Engineering",
          org: "Tacoma Community College"
        }
      ]
    },

    /* ===================== SKILLS ===================== */

    {
      id: "skills",
      group: "Skills",
      station: "Skills",
      machine: "toolboard",
      title: "Skills and credentials",
      groups: [
        { title: "CAD and analysis", text: "SolidWorks parts, assemblies, drawings, weldments, and Simulation. Fusion 360 (basic), AutoCAD (learning). MATLAB, Simulink, Python, Excel." },
        { title: "Robotics and controls", text: "C++ on Arduino Mega and ESP32, PID and feedforward control, encoder dead reckoning, camera calibration, AprilTags, UART and Bluetooth, stepper and servo motors." },
        { title: "Shop and inspection", text: "CNC and manual mill, lathe, FDM 3D printing, drilling and tapping. Calipers, micrometers, dial indicator, gauge pins." },
        { title: "Methods", text: "GD&T drawings, tolerance analysis, design for manufacturing, checking FEA against hand calculations, root cause analysis." },
        { title: "Certifications", text: "SolidWorks CSWA exam, Part 2 passed. MathWorks Simulink Onramp and Signal Processing Onramp." },
        { title: "Coursework topics", text: "Bolted joints and fasteners, thin wall pressure vessels, pumps, piping, heat exchangers, fuel cells and electrolysis, power plant engineering." },
        { title: "Languages", text: "English and Swahili, both fluent." }
      ]
    },

    /* ===================== EXPERIENCE ===================== */

    {
      id: "experience",
      group: "Experience",
      station: "Experience",
      machine: "locker",
      title: "Work experience",
      tiles: [
        ["2023", "working day and overnight shifts since"],
        ["5", "new staff trained on safety protocols"]
      ],
      entries: [
        {
          when: "Spring 2027",
          title: "Incoming Intern",
          org: "Toray Composite Materials America, Tacoma, WA",
          text: "Through the IACMI internship program in composites and advanced manufacturing."
        },
        {
          when: "July 2023 to present",
          title: "Direct Support Professional",
          org: "Ambitions of Washington, Tacoma, WA",
          list: [
            "Follow fire safety, seizure response, medication, and emergency protocols on day and overnight shifts and write incident reports.",
            "Trained about five new staff on safety and care protocols while carrying a full time engineering course load."
          ]
        }
      ]
    },

    /* ===================== ABOUT AND CONTACT ===================== */

    {
      id: "about",
      group: "About",
      station: "About",
      machine: "door",
      title: "About and contact",
      text: [
        "I'm a senior in mechanical engineering at the University of Washington Tacoma, graduating in June 2027 with a 3.76 GPA, after an associate degree from Tacoma Community College. I'm a member of the UWT Engineering Club.",
        "The work I want is clean energy hardware: electrolyzers, wind, tidal, and the test stands and fixtures that prove them out. My tidal energy course with the Pacific Marine Energy Center made that direction concrete.",
        "Since 2023 I've also worked day and overnight shifts as a direct support professional at Ambitions of Washington. That job runs on following safety protocols exactly and writing clear incident reports, and I've trained new staff on those protocols."
      ],
      specs: [
        ["Degree", "B.S. Mechanical Engineering, June 2027"],
        ["Also", "A.S. Mechanical Engineering, Tacoma Community College, 2024"],
        ["Location", "Tacoma, WA, open to relocation"],
        ["Available", "Full time from late June 2027"]
      ],
      contact: true
    }

  ],

  /* ===================== ONE PAGE RESUME ===================== */
  // resume.html lays this out on one letter page. After you edit it, open resume.html,
  // print to PDF, and save over assets/Isaac_Waithaka_Resume.pdf.
  sheet: {
    headline: "Mechanical Engineering Student, Class of 2027",
    place: "Tacoma, WA (open to relocation)",
    summary: "Mechanical engineering senior (B.S. June 2027, 3.76 GPA) seeking internships and entry level mechanical engineering roles. I take work from CAD and hand calculations to built and tested hardware: an FEA checked aluminum lift hook, 3D printed planetary gears, machined parts inspected to GD&T drawings, and an autonomous cube handling robot.",
    education: [
      ["B.S. Mechanical Engineering, University of Washington Tacoma", "Expected June 2027", "GPA 3.76. Mechanical Design I and II, Mechatronics, Materials Science, Fluid Mechanics, Thermodynamics, Heat Transfer, Power Plant Systems"],
      ["A.S. Mechanical Engineering, Tacoma Community College", "June 2024", ""]
    ],
    projects: [
      ["Alder Dam Intake Gate Crane Redesign, team of 4", "Senior capstone for Tacoma Public Utilities, in progress", [
        "Redesigning the trolley, hoist, and travel drive of the intake gate crane at Tacoma Power's 50 MW Alder Dam as a plug and play replacement, with drawings, calculations, and a small scale prototype.",
        "Working the hoist calculations (motor horsepower, reducer, wire rope, drum) and testing a SolidWorks weldment library for the trolley frame."]],
      ["Autonomous Cube Handling Robot, team of 3", "TME 441 Mechatronics, fall 2026", [
        "Co-developed C++ code for a robot that finds, lifts, carries, and flips tagged cubes; went from 1 of 3 to 3 of 3 cubes cleared in one day by fixing missed detections and adding retries.",
        "Cut heading drift on a 150 cm drive from about 4 degrees to 0.3 with encoder dead reckoning, a speed ramp, and heading hold."]],
      ["Patient Lift Hook, team of 4", "TME 341 Mechanical Design I", [
        "Cut hook mass 38% while holding a 2.03 safety factor at 500 lbf across four 6061-T6 concepts in SolidWorks Simulation; hand calculations agreed with FEA within 10.7%."]],
      ["Robotic Elbow Planetary Gearbox, team of 9", "TME 342 Mechanical Design II", [
        "Led the three person gear team on a 3 stage, 80:1 gearbox (100 W, 4,000 RPM input); set ±0.1 mm backlash so printed stages meshed, and checked AGMA 2001-D04 safety factors in MATLAB."]],
      ["Multitool and Plumb Bob, solo", "TME 345 Machining", [
        "Machined from GD&T drawings on CNC and manual mills and a lathe; inspected 28 features, found 8 out of tolerance, and traced each to a cause."]],
      ["Also", "", ["Acoustic signature of 3D print infill (315 Hz band separates 15% from 80%), breakwater flume study, materials testing lab, ESP32 self balancing robot (in progress)."]]
    ],
    work: [
      ["Incoming Intern, Toray Composite Materials America, Tacoma, WA (IACMI internship program)", "Spring 2027", []],
      ["Direct Support Professional, Ambitions of Washington, Tacoma, WA", "July 2023 to present", [
        "Follow fire safety, seizure response, medication, and emergency protocols on day and overnight shifts and write incident reports; trained about five new staff while carrying a full time engineering course load."]]
    ],
    skills: [
      ["CAD and analysis", "SolidWorks (assemblies, drawings, weldments, Simulation), Fusion 360 (basic), AutoCAD (learning), MATLAB, Simulink, Python, C++, Excel"],
      ["Shop and inspection", "CNC and manual mill, lathe, FDM 3D printing, tapping, calipers, micrometers, dial indicator, gauge pins"],
      ["Robotics", "PID and feedforward control, dead reckoning, camera calibration, Arduino, ESP32, encoders, steppers, servos"],
      ["Certifications", "SolidWorks CSWA exam, Part 2 passed; MathWorks Simulink Onramp; MathWorks Signal Processing Onramp"],
      ["Languages", "English and Swahili, both fluent"]
    ]
  }
};
