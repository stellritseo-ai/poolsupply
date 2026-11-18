/**
 * Phase 5 — Category landing page content.
 *
 * Each of the 17 target category slugs has its own unique SEO title, meta description, H1,
 * introduction, buying advice, FAQs and related-category links. Copy is intentionally
 * general-purpose and technical: it never invents product specifications, model compatibility,
 * pricing or manufacturer endorsements. Product-specific facts come from the live catalog.
 */

export interface LandingFaq {
  q: string;
  a: string;
}

export interface CategoryLanding {
  slug: string;
  /** Short display name used in breadcrumbs, filters and internal links */
  name: string;
  /** Exactly one H1 per page */
  h1: string;
  seoTitle: string;
  metaDescription: string;
  /** Original category introduction rendered above the product grid */
  intro: string;
  /** Short "types of" chips */
  subcategories: string[];
  /** Buying-advice bullets rendered below the product grid */
  buyingAdvice: Array<{ title: string; body: string }>;
  faqs: LandingFaq[];
  /** Slugs of related category landing pages */
  related: string[];
  /** Spec-filter groups surfaced as functional filters for the category */
  facets: Array<{ name: string; options: Array<{ label: string; value: string }> }>;
}

export const CATEGORY_LANDINGS: Record<string, CategoryLanding> = {
  "commercial-pool-pumps": {
    slug: "commercial-pool-pumps",
    name: "Commercial Pool Pumps",
    h1: "Commercial Pool Pumps",
    seoTitle: "Commercial Pool Pumps & Circulation Pumps | Pool Supply Wholesalers",
    metaDescription:
      "Browse commercial and residential pool pumps from Pentair, Hayward, Jandy and Waterway. Compare horsepower, voltage and port size, then order with free nationwide shipping.",
    intro:
      "Circulation pumps move every gallon of pool water through the filter, heater and sanitizer, so they set the baseline for water quality and operating cost. This page lists the pumps in our catalog, including high-flow and commercial-duty models. Check the manufacturer model number, horsepower, voltage and port size on each listing against your equipment pad before ordering.",
    subcategories: ["Commercial Pumps", "Single Speed Pumps", "Variable Speed Pumps", "Pump Parts"],
    buyingAdvice: [
      {
        title: "Size to flow rate, not horsepower",
        body: "Start with the required turnover flow (pool volume ÷ turnover time) and your system's total dynamic head. A pump is selected from its published flow curve at that head — horsepower alone does not describe performance. Our Equipment Sizing Wizard shows the arithmetic.",
      },
      {
        title: "Confirm voltage and phase",
        body: "Many commercial pumps are 208–230 V or three-phase. Match the data plate on the motor you are replacing and have a licensed electrician verify the circuit.",
      },
      {
        title: "Check regulatory requirements",
        body: "Some jurisdictions and the U.S. Department of Energy pool pump rule restrict single-speed replacements for residential pools. Commercial facilities should also confirm local health-department requirements for turnover.",
      },
    ],
    faqs: [
      {
        q: "How do I know what size commercial pool pump I need?",
        a: "Calculate the design flow rate from your pool volume and the turnover time required by your local code, then estimate total dynamic head from pipe length, fittings, filter and heater loss. Choose a pump whose manufacturer curve delivers that flow at that head.",
      },
      {
        q: "Can I replace only the motor instead of the whole pump?",
        a: "Often yes, if the frame size and flange type match. See our Pool Pump Motors category and compare the motor frame, horsepower and voltage with the existing data plate.",
      },
    ],
    related: [
      "variable-speed-pool-pumps",
      "pool-pump-motors",
      "commercial-pool-filters",
      "pool-plumbing-and-parts",
    ],
    facets: [
      {
        name: "Horsepower (HP)",
        options: [
          { label: "1.5 HP", value: "1.5 HP" },
          { label: "2.0 HP", value: "2.0 HP" },
          { label: "3.0 HP", value: "3.0 HP" },
          { label: "5.0 HP", value: "5.0 HP" },
        ],
      },
      {
        name: "Speed Type",
        options: [
          { label: "Variable Speed", value: "Variable Speed" },
          { label: "Single Speed", value: "Single Speed" },
        ],
      },
      {
        name: "Voltage",
        options: [
          { label: "115V / 230V", value: "115" },
          { label: "230V", value: "230" },
          { label: "460V", value: "460" },
        ],
      },
    ],
  },

  "variable-speed-pool-pumps": {
    slug: "variable-speed-pool-pumps",
    name: "Variable Speed Pool Pumps",
    h1: "Variable Speed Pool Pumps",
    seoTitle: "Variable Speed Pool Pumps | Energy-Efficient Pumps | Pool Supply Wholesalers",
    metaDescription:
      "Shop variable speed pool pumps from Pentair, Hayward and Jandy. Compare horsepower, voltage and control options for energy-efficient pool circulation.",
    intro:
      "Variable speed pumps use permanent-magnet motors that can run at many speeds, so the pump can circulate slowly for most of the day and speed up only for tasks like vacuuming or running a heater. Because pump power rises steeply with speed, running slower usually reduces electricity use significantly compared with a single-speed pump moving the same water volume over a longer period.",
    subcategories: [
      "Variable Speed Pumps",
      "Variable Speed Motors",
      "Pump Drives & Keypads",
      "Replacement Parts",
    ],
    buyingAdvice: [
      {
        title: "Verify automation compatibility",
        body: "If you use an automation system, confirm the pump's communication protocol or relay control is supported by your controller before purchasing.",
      },
      {
        title: "Review minimum flow needs",
        body: "Heaters, salt cells and some cleaners require a minimum flow. Program the lowest speed that still satisfies those devices.",
      },
      {
        title: "Match plumbing and union size",
        body: "Confirm the pump's suction and discharge port sizes against your existing plumbing so you can reuse unions and avoid extra fittings.",
      },
    ],
    faqs: [
      {
        q: "Why do variable speed pumps cost less to run?",
        a: "Pump power consumption rises roughly with the cube of speed under ideal conditions, so cutting speed in half can cut power dramatically. Actual savings depend on your plumbing, run schedule and local electricity rates.",
      },
      {
        q: "Do I need a different pump for a saltwater pool?",
        a: "Saltwater pools use the same pump types, but the salt cell needs a minimum flow rate. Check the cell manufacturer's flow requirement when programming speeds.",
      },
    ],
    related: [
      "commercial-pool-pumps",
      "pool-pump-motors",
      "pool-automation-systems",
      "salt-chlorine-generators",
    ],
    facets: [
      {
        name: "Horsepower (HP)",
        options: [
          { label: "1.0 HP", value: "1.0 HP" },
          { label: "1.5 HP", value: "1.5 HP" },
          { label: "2.7 HP", value: "2.7 HP" },
          { label: "3.0 HP", value: "3.0 HP" },
        ],
      },
      {
        name: "Voltage",
        options: [
          { label: "115V / 230V", value: "115" },
          { label: "230V", value: "230" },
        ],
      },
    ],
  },

  "pool-pump-motors": {
    slug: "pool-pump-motors",
    name: "Pool Pump Motors",
    h1: "Pool Pump Motors & Replacement Motors",
    seoTitle: "Pool Pump Motors | Replacement Motors & Parts | Pool Supply Wholesalers",
    metaDescription:
      "Replacement pool pump motors and related parts. Match frame, flange, horsepower and voltage to your existing pump before you order.",
    intro:
      "When a pump motor fails but the wet end is sound, replacing only the motor can restore circulation at lower cost than a new pump. Success depends on matching the motor frame, flange style, shaft, rotation, horsepower and voltage. Use the data plate on your existing motor as the reference.",
    subcategories: [
      "Square Flange Motors",
      "C-Face Motors",
      "Motor Parts",
      "Seals & Capacitors",
    ],
    buyingAdvice: [
      {
        title: "Read the data plate",
        body: "Record the frame designation, horsepower, voltage, phase, service factor and flange style from the existing motor before ordering a replacement.",
      },
      {
        title: "Replace the shaft seal",
        body: "Install a new mechanical seal whenever the motor is changed. Reusing an old seal is a common cause of early failure.",
      },
      {
        title: "Have an electrician verify wiring",
        body: "Pool pump motors are bonded and often wired for dual voltage. Confirm the wiring configuration with a qualified electrician.",
      },
    ],
    faqs: [
      {
        q: "Is a replacement motor the same as the original manufacturer motor?",
        a: "Not necessarily. Listings show the manufacturer and model number. Confirm the frame, horsepower and electrical specifications match your pump rather than relying on brand alone.",
      },
      {
        q: "What does service factor mean?",
        a: "Service factor is a multiplier indicating how much the motor can be loaded beyond its rated horsepower for short periods. It helps compare similar motors but should not be used to oversize a pump.",
      },
    ],
    related: ["commercial-pool-pumps", "variable-speed-pool-pumps", "pool-plumbing-and-parts"],
    facets: [
      {
        name: "Horsepower (HP)",
        options: [
          { label: "1.0 HP", value: "1.0 HP" },
          { label: "1.5 HP", value: "1.5 HP" },
          { label: "2.0 HP", value: "2.0 HP" },
          { label: "3.0 HP", value: "3.0 HP" },
        ],
      },
      {
        name: "Voltage",
        options: [
          { label: "115V / 230V", value: "115" },
          { label: "230V", value: "230" },
        ],
      },
    ],
  },

  "pool-heaters": {
    slug: "pool-heaters",
    name: "Pool Heaters",
    h1: "Pool Heaters",
    seoTitle: "Pool Heaters: Gas & Electric Pool Heating | Pool Supply Wholesalers",
    metaDescription:
      "Shop pool heaters including natural gas, propane and electric models from Raypak, Pentair, Hayward and Jandy. Compare BTU output and fuel type.",
    intro:
      "Pool heaters raise water temperature to extend the swim season or maintain a spa. This page covers the heaters and heater parts in our catalog across fuel types. Choose by required BTU output, available fuel or power supply, installation location and local code.",
    subcategories: ["Natural Gas Heaters", "Propane Heaters", "Heat Pumps", "Heater Parts"],
    buyingAdvice: [
      {
        title: "Size by surface area and temperature rise",
        body: "Heating load depends mostly on surface area, desired temperature rise, wind exposure and whether the pool is covered. Our Sizing Wizard shows a BTU estimate with formulas.",
      },
      {
        title: "Verify fuel supply and venting",
        body: "Gas heaters require properly sized gas lines and venting. Have a licensed professional confirm supply, clearances and local code compliance.",
      },
      {
        title: "Check flow and chemistry limits",
        body: "Heaters specify minimum and maximum flow and acceptable water chemistry. Out-of-range conditions can damage the heat exchanger.",
      },
    ],
    faqs: [
      {
        q: "How many BTUs do I need to heat my pool?",
        a: "A common estimate is surface area × temperature rise × 12 for a heat-up in about 24 hours, adjusted for wind and cover. Use the formula in our Sizing Wizard for a preliminary figure and confirm with a pool professional.",
      },
      {
        q: "Should I choose a gas heater or a heat pump?",
        a: "Gas heaters heat quickly regardless of air temperature. Heat pumps are efficient but depend on ambient air temperature. See our Gas Pool Heaters and Pool Heat Pumps pages for each type.",
      },
    ],
    related: ["gas-pool-heaters", "pool-heat-pumps", "commercial-pool-pumps", "pool-automation-systems"],
    facets: [
      {
        name: "Fuel Type",
        options: [
          { label: "Natural Gas", value: "Natural Gas" },
          { label: "Propane (LP)", value: "Propane" },
          { label: "Electric Heat Pump", value: "Heat Pump" },
        ],
      },
      {
        name: "Heating Capacity",
        options: [
          { label: "150K BTU", value: "150" },
          { label: "250K BTU", value: "250" },
          { label: "400K BTU", value: "400" },
        ],
      },
    ],
  },

  "gas-pool-heaters": {
    slug: "gas-pool-heaters",
    name: "Gas Pool Heaters",
    h1: "Gas Pool Heaters (Natural Gas & Propane)",
    seoTitle: "Gas Pool Heaters | Natural Gas & Propane Heaters | Pool Supply Wholesalers",
    metaDescription:
      "Natural gas and propane pool heaters from Raypak, Pentair, Hayward and Jandy. Compare BTU input, heat exchanger type and ignition style.",
    intro:
      "Gas pool heaters burn natural gas or propane to heat water as it passes through a heat exchanger, so they can raise temperature quickly regardless of air temperature. Specifications to compare include BTU input, thermal efficiency, heat exchanger material, ignition type, and indoor or outdoor rating.",
    subcategories: [
      "Natural Gas Heaters",
      "Propane (LP) Heaters",
      "Commercial Heaters",
      "Heat Exchangers & Parts",
    ],
    buyingAdvice: [
      {
        title: "Match gas type to the unit",
        body: "Natural gas and propane units use different orifices or conversion kits. Confirm the fuel type of the model number you order.",
      },
      {
        title: "Commercial installs need verification",
        body: "Commercial and multi-family installations may need specific venting, code approvals and permits. Consult the heater manufacturer's installation manual and the local authority.",
      },
      {
        title: "Plan for water chemistry",
        body: "Keep pH, alkalinity and calcium hardness in range to protect the heat exchanger and keep warranty coverage in place.",
      },
    ],
    faqs: [
      {
        q: "Can a natural gas heater be converted to propane?",
        a: "Some models offer a manufacturer conversion kit while others are factory-set. Confirm the specific model number in the manufacturer's documentation.",
      },
      {
        q: "What is thermal efficiency on a pool heater?",
        a: "It is the percentage of fuel energy that ends up as heat in the water. Higher efficiency lowers fuel use. Compare efficiency values published by the manufacturer for each model.",
      },
    ],
    related: ["pool-heaters", "pool-heat-pumps", "commercial-pool-pumps", "pool-plumbing-and-parts"],
    facets: [
      {
        name: "Fuel Type",
        options: [
          { label: "Natural Gas", value: "Natural Gas" },
          { label: "Propane (LP)", value: "Propane" },
        ],
      },
      {
        name: "Heating Capacity",
        options: [
          { label: "150K BTU", value: "150" },
          { label: "250K BTU", value: "250" },
          { label: "400K BTU", value: "400" },
        ],
      },
      {
        name: "Emissions",
        options: [{ label: "Low NOx", value: "Low NOx" }],
      },
    ],
  },

  "pool-heat-pumps": {
    slug: "pool-heat-pumps",
    name: "Pool Heat Pumps",
    h1: "Pool Heat Pumps",
    seoTitle: "Pool Heat Pumps | Electric Pool Heating | Pool Supply Wholesalers",
    metaDescription:
      "Electric pool heat pumps for residential and commercial pools. Compare BTU output, voltage and manufacturer model numbers.",
    intro:
      "Pool heat pumps move heat from outdoor air into pool water using electricity rather than burning fuel. They are efficient when air temperatures are moderate, and slower than gas heaters during cold weather. Compare rated heating capacity at standard test conditions, electrical requirements and installation space.",
    subcategories: ["Heat-Only Heat Pumps", "Heat/Cool Units", "Titanium Heat Exchangers", "Parts"],
    buyingAdvice: [
      {
        title: "Check the rating conditions",
        body: "Published BTU and COP values are measured at specific air and water temperatures. Output drops as air temperature falls.",
      },
      {
        title: "Verify electrical supply",
        body: "Heat pumps typically need a dedicated 208–240 V circuit. Confirm breaker size and wire gauge in the installation manual.",
      },
      {
        title: "Allow airflow clearance",
        body: "The fan needs unobstructed intake and discharge space. Follow the manufacturer's clearance requirements.",
      },
    ],
    faqs: [
      {
        q: "Do heat pumps work in cold weather?",
        a: "They can operate in cool conditions but output and efficiency fall as air temperature falls. Most manufacturers specify a minimum operating air temperature.",
      },
      {
        q: "How long does it take to heat a pool with a heat pump?",
        a: "It depends on pool volume, heat pump capacity, air temperature and whether a cover is used. Heat pumps typically raise temperature gradually rather than quickly.",
      },
    ],
    related: ["pool-heaters", "gas-pool-heaters", "pool-automation-systems"],
    facets: [
      {
        name: "Voltage",
        options: [
          { label: "208–240V", value: "230" },
          { label: "Three-Phase", value: "3 Phase" },
        ],
      },
      {
        name: "Type",
        options: [
          { label: "Heat Only", value: "Heat Only" },
          { label: "Heat & Cool", value: "Heat & Cool" },
        ],
      },
    ],
  },

  "commercial-pool-filters": {
    slug: "commercial-pool-filters",
    name: "Commercial Pool Filters",
    h1: "Commercial Pool Filters",
    seoTitle: "Commercial Pool Filters | Cartridge, Sand & DE | Pool Supply Wholesalers",
    metaDescription:
      "Commercial and residential pool filters: cartridge, sand and DE. Compare filter area, flow rating and manufacturer model numbers.",
    intro:
      "Filters remove suspended particles that sanitizer alone cannot. Size a filter by its rated flow and filter area against your design flow rate, and choose the media — cartridge, sand or diatomaceous earth — that suits your maintenance capacity and filtration goals.",
    subcategories: [
      "Cartridge Filters",
      "Sand Filters",
      "DE Filters",
      "Filter Elements & Parts",
    ],
    buyingAdvice: [
      {
        title: "Don't exceed the rated flow",
        body: "Operating beyond a filter's maximum design flow reduces filtration and can damage internal components. Size to the pool's design flow rate.",
      },
      {
        title: "Match replacement elements by model",
        body: "Cartridges and grids are model-specific. Match the manufacturer part number rather than dimensions alone.",
      },
      {
        title: "Plan for backwash or cleaning access",
        body: "Sand and DE filters need a backwash discharge path. Cartridge filters need clearance and a cleaning area.",
      },
    ],
    faqs: [
      {
        q: "Which filter type is best for a commercial pool?",
        a: "It depends on flow rate, space, local code and maintenance resources. Our Cartridge vs Sand vs DE comparison explains the trade-offs.",
      },
      {
        q: "How do I know when to clean my filter?",
        a: "Clean or backwash when the pressure gauge rises a few PSI above the clean starting pressure, following the manufacturer's recommendation.",
      },
    ],
    related: [
      "cartridge-pool-filters",
      "de-pool-filters",
      "commercial-pool-pumps",
      "pool-plumbing-and-parts",
    ],
    facets: [
      {
        name: "Filter Media",
        options: [
          { label: "Cartridge", value: "Cartridge" },
          { label: "Sand", value: "Sand" },
          { label: "DE", value: "D.E." },
        ],
      },
      {
        name: "Filtration Area",
        options: [
          { label: "100–200 sq ft", value: "100" },
          { label: "300–450 sq ft", value: "400" },
          { label: "500+ sq ft", value: "500" },
        ],
      },
    ],
  },

  "cartridge-pool-filters": {
    slug: "cartridge-pool-filters",
    name: "Cartridge Pool Filters",
    h1: "Cartridge Pool Filters & Replacement Cartridges",
    seoTitle: "Cartridge Pool Filters & Replacement Elements | Pool Supply Wholesalers",
    metaDescription:
      "Cartridge pool filters and replacement filter elements. Match by manufacturer model number and review filter area before ordering.",
    intro:
      "Cartridge filters trap debris in pleated polyester media and are cleaned by rinsing the element rather than backwashing, so they do not discharge backwash water. Their large surface area gives long cleaning intervals when sized properly.",
    subcategories: ["Cartridge Filter Tanks", "Replacement Cartridges", "Filter Parts"],
    buyingAdvice: [
      {
        title: "Use the manufacturer part number",
        body: "Cartridge elements are model-specific. Compare the part or model number on your existing element.",
      },
      {
        title: "Replace in sets when required",
        body: "Many filters use multiple elements. Replace all elements together to keep pressure balanced.",
      },
      {
        title: "Consider element life",
        body: "Media wears with cleaning cycles. Replace when pleats are torn, flattened or no longer return to clean pressure.",
      },
    ],
    faqs: [
      {
        q: "How often should I replace a cartridge?",
        a: "Replacement interval depends on bather load, water chemistry and cleaning practices. Replace when the cartridge is damaged or cannot be restored by cleaning.",
      },
      {
        q: "Can I use a cartridge with a different brand's filter?",
        a: "Only if the manufacturer lists it as an interchange for your exact filter model. Dimension matching alone is not enough.",
      },
    ],
    related: ["commercial-pool-filters", "de-pool-filters", "commercial-pool-pumps"],
    facets: [
      {
        name: "Filtration Area",
        options: [
          { label: "100–200 sq ft", value: "100" },
          { label: "300–450 sq ft", value: "400" },
          { label: "500+ sq ft", value: "500" },
        ],
      },
    ],
  },

  "de-pool-filters": {
    slug: "de-pool-filters",
    name: "DE Pool Filters",
    h1: "DE (Diatomaceous Earth) Pool Filters",
    seoTitle: "DE Pool Filters & Grids | Diatomaceous Earth | Pool Supply Wholesalers",
    metaDescription:
      "Diatomaceous earth (DE) pool filters, grids and parts. DE media provides fine filtration; compare filter area and flow rating.",
    intro:
      "DE filters coat fabric grids with diatomaceous earth powder to capture very fine particles. They offer fine filtration but require adding DE after backwashing and handling used media properly. Check local rules about discharge of DE backwash water.",
    subcategories: ["DE Filter Tanks", "Grids & Manifolds", "Filter Parts"],
    buyingAdvice: [
      {
        title: "Check backwash discharge rules",
        body: "Some jurisdictions restrict DE discharge to storm drains. Confirm local requirements before installing.",
      },
      {
        title: "Match grids and manifolds by model",
        body: "Internal components are model-specific. Use the manufacturer part number.",
      },
      {
        title: "Handle DE safely",
        body: "Use a dust mask when handling dry powder and follow the manufacturer's instructions.",
      },
    ],
    faqs: [
      {
        q: "How much DE do I add after a backwash?",
        a: "The amount depends on filter model and area. Follow the manufacturer's instructions printed on the filter or in its manual.",
      },
      {
        q: "Are DE filters better than cartridge filters?",
        a: "They filter finer particles but need more maintenance. See our Cartridge vs Sand vs DE comparison to decide for your application.",
      },
    ],
    related: ["commercial-pool-filters", "cartridge-pool-filters", "commercial-pool-pumps"],
    facets: [
      {
        name: "Filtration Area",
        options: [
          { label: "24–48 sq ft", value: "24" },
          { label: "60–72 sq ft", value: "60" },
          { label: "100+ sq ft", value: "100" },
        ],
      },
    ],
  },

  "pool-lights": {
    slug: "pool-lights",
    name: "Pool Lights",
    h1: "Pool Lights & Underwater Lighting",
    seoTitle: "Pool Lights & Underwater Fixtures | Pool Supply Wholesalers",
    metaDescription:
      "Pool and spa lights including LED and halogen fixtures, niches and transformers. Match voltage, size and cord length before ordering.",
    intro:
      "Underwater lighting improves safety and ambiance. Key compatibility factors are fixture voltage (12 V or 120 V), niche size, cord length, and whether you need a transformer or controller. Lighting installations must follow the National Electrical Code and local requirements.",
    subcategories: ["Pool Light Fixtures", "Niches & Housings", "Transformers", "Bulbs & Lamps"],
    buyingAdvice: [
      {
        title: "Match voltage and niche",
        body: "A replacement fixture must match the existing voltage and fit the installed niche. Check the label on the current fixture.",
      },
      {
        title: "Use a transformer rated for the load",
        body: "Low-voltage fixtures need a transformer sized for total wattage. Consult the manufacturer's guidance.",
      },
      {
        title: "Hire a licensed electrician",
        body: "Pool lighting circuits require GFCI protection and proper bonding. Work should be done by a licensed professional.",
      },
    ],
    faqs: [
      {
        q: "Can I replace a halogen light with LED?",
        a: "Many LED lamps are designed as drop-in replacements for specific fixtures, but compatibility depends on voltage and housing. Verify the manufacturer's compatibility list.",
      },
      {
        q: "What is the difference between 12 V and 120 V pool lights?",
        a: "12 V systems use a transformer to step voltage down, while 120 V fixtures connect to line voltage. Never mix fixture and supply voltage.",
      },
    ],
    related: ["led-pool-lights", "pool-automation-systems", "pool-plumbing-and-parts"],
    facets: [
      {
        name: "Voltage",
        options: [
          { label: "12V", value: "12V" },
          { label: "120V", value: "120V" },
        ],
      },
      {
        name: "Color",
        options: [
          { label: "Color Changing", value: "Color" },
          { label: "White", value: "White" },
        ],
      },
    ],
  },

  "led-pool-lights": {
    slug: "led-pool-lights",
    name: "LED Pool Lights",
    h1: "LED Pool Lights",
    seoTitle: "LED Pool Lights | Color & White LED Pool Light Fixtures | Pool Supply Wholesalers",
    metaDescription:
      "LED pool lights and replacement LED lamps for pools and spas. Compare voltage, color options and compatibility with your niche.",
    intro:
      "LED pool lights draw less power than incandescent or halogen lights and last longer between replacements. They come as complete fixtures or replacement lamps and can be white or color-changing. Control options vary by manufacturer.",
    subcategories: ["Color LED Lights", "White LED Lights", "Replacement LED Lamps", "Controllers"],
    buyingAdvice: [
      {
        title: "Confirm color control method",
        body: "Some lights change color through a switch sequence while others use a dedicated controller or automation system. Verify compatibility.",
      },
      {
        title: "Check cord length",
        body: "Cord length must reach the junction box. Measure before ordering.",
      },
      {
        title: "Verify warranty requirements",
        body: "Warranty coverage may depend on installation by a qualified pool professional.",
      },
    ],
    faqs: [
      {
        q: "Do LED pool lights save energy?",
        a: "LEDs generally consume much less power than halogen lamps of similar brightness. Actual savings depend on the fixture and hours of use.",
      },
      {
        q: "Will an LED lamp fit my existing fixture?",
        a: "Only if the manufacturer lists it as compatible with your fixture model. Check model numbers rather than physical appearance alone.",
      },
    ],
    related: ["pool-lights", "pool-automation-systems", "salt-chlorine-generators"],
    facets: [
      {
        name: "Color",
        options: [
          { label: "Color Changing", value: "Color" },
          { label: "White", value: "White" },
        ],
      },
      {
        name: "Voltage",
        options: [
          { label: "12V", value: "12V" },
          { label: "120V", value: "120V" },
        ],
      },
    ],
  },

  "pool-automation-systems": {
    slug: "pool-automation-systems",
    name: "Pool Automation Systems",
    h1: "Pool Automation Systems & Controllers",
    seoTitle: "Pool Automation Systems & Controllers | Pool Supply Wholesalers",
    metaDescription:
      "Pool automation controllers, remotes and parts from Pentair, Hayward and Jandy. Compare relay counts, pump control and app connectivity.",
    intro:
      "Automation systems schedule and control pumps, heaters, lights, valves and sanitizers from one controller. When choosing, count the circuits you need, confirm which pump and heater protocols the system supports, and decide whether you want remote access.",
    subcategories: ["Control Systems", "Remotes", "Valve Actuators", "Control Boards"],
    buyingAdvice: [
      {
        title: "List every circuit you want to control",
        body: "Count pumps, heaters, lights, valves and water features, then compare against the controller's relay and valve outputs.",
      },
      {
        title: "Check protocol compatibility",
        body: "Variable speed pumps and heaters communicate in different ways. Confirm supported models with the manufacturer.",
      },
      {
        title: "Plan connectivity",
        body: "Remote access may require a gateway, Wi-Fi bridge or internet connection.",
      },
    ],
    faqs: [
      {
        q: "Can I add automation to an existing pool?",
        a: "Often yes. The main considerations are equipment compatibility, wiring access and space in the equipment pad.",
      },
      {
        q: "Does automation reduce energy use?",
        a: "It can, by scheduling equipment only when needed and controlling variable speed pumps, but savings depend on how you program it.",
      },
    ],
    related: [
      "variable-speed-pool-pumps",
      "pool-heaters",
      "salt-chlorine-generators",
      "led-pool-lights",
    ],
    facets: [
      {
        name: "System Platform",
        options: [
          { label: "Pentair IntelliCenter", value: "IntelliCenter" },
          { label: "Hayward OmniLogic", value: "OmniLogic" },
          { label: "Jandy AquaLink", value: "AquaLink" },
        ],
      },
      {
        name: "Connectivity",
        options: [{ label: "Wi-Fi", value: "Wi-Fi" }],
      },
    ],
  },

  "salt-chlorine-generators": {
    slug: "salt-chlorine-generators",
    name: "Salt Chlorine Generators",
    h1: "Salt Chlorine Generators & Replacement Cells",
    seoTitle: "Salt Chlorine Generators & Salt Cells | Pool Supply Wholesalers",
    metaDescription:
      "Salt chlorine generators, replacement salt cells and chlorine feeders. Size by pool volume and chlorine output rating.",
    intro:
      "Salt chlorine generators produce chlorine by electrolysis of dissolved salt as water passes through a cell. Select by the cell's rated output relative to pool volume and bather load, and verify the minimum flow and salt level the manufacturer specifies.",
    subcategories: [
      "Complete Salt Systems",
      "Replacement Cells",
      "Chlorine Feeders",
      "Control Modules",
    ],
    buyingAdvice: [
      {
        title: "Size with headroom",
        body: "Choose a cell rated for more than your pool's volume to avoid running at 100% output constantly.",
      },
      {
        title: "Check cell compatibility",
        body: "Replacement cells are model-specific. Match the manufacturer part number.",
      },
      {
        title: "Verify materials compatibility",
        body: "Some stone, metal and coping materials are sensitive to salt water. Consider your pool's construction.",
      },
    ],
    faqs: [
      {
        q: "How long does a salt cell last?",
        a: "Cell life depends on use, water balance and cleaning habits. Manufacturers state expected life in hours or years — see the product documentation.",
      },
      {
        q: "Do salt pools still need chlorine?",
        a: "Yes. A salt system generates chlorine from salt on-site rather than adding chlorine products directly.",
      },
    ],
    related: [
      "pool-automation-systems",
      "variable-speed-pool-pumps",
      "pool-chemicals",
      "commercial-pool-filters",
    ],
    facets: [
      {
        name: "Pool Size",
        options: [
          { label: "Up to 15,000 gal", value: "15,000" },
          { label: "Up to 25,000 gal", value: "25,000" },
          { label: "Up to 40,000 gal", value: "40,000" },
        ],
      },
    ],
  },

  "robotic-pool-cleaners": {
    slug: "robotic-pool-cleaners",
    name: "Robotic Pool Cleaners",
    h1: "Robotic Pool Cleaners",
    seoTitle: "Robotic Pool Cleaners & Parts | Pool Supply Wholesalers",
    metaDescription:
      "Robotic, pressure-side and suction pool cleaners and parts from Maytronics (Dolphin), Polaris, Zodiac and others.",
    intro:
      "Robotic cleaners are self-contained units with their own motor and filter, so they operate independently of the pool's circulation system. Compare pool surface type, cable length, filter basket type and scrubbing capability for your pool.",
    subcategories: [
      "Robotic Cleaners",
      "Pressure-Side Cleaners",
      "Suction-Side Cleaners",
      "Cleaner Parts",
    ],
    buyingAdvice: [
      {
        title: "Match cable length to pool size",
        body: "Make sure the cable reaches the far end of the pool from the power supply location.",
      },
      {
        title: "Consider debris type",
        body: "Fine silt, leaves and large debris need different filter media. Check each cleaner's filtration options.",
      },
      {
        title: "Check parts availability",
        body: "Brushes, tracks and filters are wear items. Confirm replacement parts are available for your model.",
      },
    ],
    faqs: [
      {
        q: "Do robotic cleaners require a booster pump?",
        a: "No — robotic cleaners are powered by their own motor. Pressure-side cleaners may need a booster pump.",
      },
      {
        q: "Can robotic cleaners climb walls?",
        a: "Many can, depending on model and pool surface. Check the manufacturer's specifications.",
      },
    ],
    related: ["commercial-pool-filters", "pool-chemicals", "pool-plumbing-and-parts"],
    facets: [
      {
        name: "Cleaner Type",
        options: [
          { label: "Robotic", value: "Robotic" },
          { label: "Pressure Side", value: "Pressure" },
          { label: "Suction Side", value: "Suction" },
        ],
      },
    ],
  },

  "pool-chemicals": {
    slug: "pool-chemicals",
    name: "Pool Chemicals",
    h1: "Pool Chemicals & Water Balancers",
    seoTitle: "Pool Chemicals, Balancers & Algaecides | Pool Supply Wholesalers",
    metaDescription:
      "Pool water chemicals including balancers, algaecides, calcium hypochlorite and dichlor. Bulk quantities for pool professionals.",
    intro:
      "Pool chemicals sanitize water and maintain balance so equipment lasts and swimmers stay comfortable. Always read product labels, store chemicals separately, never mix products, and follow SDS guidance. Some products have shipping restrictions.",
    subcategories: [
      "pH & Alkalinity Balancers",
      "Algaecides",
      "Calcium Hypochlorite",
      "Dichlor & Stabilizer",
    ],
    buyingAdvice: [
      {
        title: "Test before you treat",
        body: "Use a reliable test kit or photometer, then dose according to the product label.",
      },
      {
        title: "Store safely",
        body: "Keep oxidizers away from acids, organics and moisture. Follow label and SDS instructions.",
      },
      {
        title: "Know your regulations",
        body: "Commercial pools must meet local health department water-quality requirements.",
      },
    ],
    faqs: [
      {
        q: "What chlorine level should a pool maintain?",
        a: "Target ranges depend on the sanitizer type and local code. Check your local health department or the product label for guidance.",
      },
      {
        q: "Why does my pool need stabilizer?",
        a: "Cyanuric acid slows chlorine loss from sunlight in outdoor pools. Too much can reduce chlorine effectiveness, so test and balance.",
      },
    ],
    related: ["salt-chlorine-generators", "robotic-pool-cleaners", "pool-safety-equipment"],
    facets: [
      {
        name: "Product Type",
        options: [
          { label: "Balancers", value: "Balancer" },
          { label: "Algaecides", value: "Algaecide" },
          { label: "Cal-Hypo", value: "Cal-Hypo" },
          { label: "Dichlor", value: "Dichlor" },
        ],
      },
    ],
  },

  "pool-plumbing-and-parts": {
    slug: "pool-plumbing-and-parts",
    name: "Pool Plumbing and Parts",
    h1: "Pool Plumbing, Valves & Replacement Parts",
    seoTitle: "Pool Plumbing, Valves & Replacement Parts | Pool Supply Wholesalers",
    metaDescription:
      "Pool plumbing fittings, valves, unions, gaskets and replacement parts. Match pipe size and manufacturer part numbers.",
    intro:
      "Plumbing and hardware parts connect and seal your equipment. Match pipe size (1.5, 2, 2.5, 3 or 4 inch), material and manufacturer part numbers. Replace O-rings and gaskets whenever you open a union or a valve.",
    subcategories: ["Valves", "Unions & Fittings", "O-Rings & Gaskets", "Pressure Gauges"],
    buyingAdvice: [
      {
        title: "Match pipe and port size",
        body: "Confirm the nominal pipe size and whether the part uses slip or threaded connections.",
      },
      {
        title: "Use manufacturer part numbers for repair parts",
        body: "O-rings, gaskets and valve internals are model-specific. Search by the part number on the original component.",
      },
      {
        title: "Consider flow velocity",
        body: "Undersized plumbing raises head loss and noise. Check pipe sizing guidance in our Sizing Wizard.",
      },
    ],
    faqs: [
      {
        q: "How do I find the right O-ring?",
        a: "Match the manufacturer part number printed in the component manual or exploded diagram. Dimensions alone may not be enough.",
      },
      {
        q: "Should I use PVC cement or threaded fittings?",
        a: "Follow the equipment manufacturer's instructions. Slip connections are cemented; threaded connections use thread sealant approved for the material.",
      },
    ],
    related: [
      "commercial-pool-pumps",
      "commercial-pool-filters",
      "pool-heaters",
      "pool-safety-equipment",
    ],
    facets: [
      {
        name: "Pipe Size",
        options: [
          { label: '1.5"', value: '1.5"' },
          { label: '2"', value: '2"' },
          { label: '2.5"', value: '2.5"' },
          { label: '3"', value: '3"' },
        ],
      },
    ],
  },

  "pool-safety-equipment": {
    slug: "pool-safety-equipment",
    name: "Pool Safety Equipment",
    h1: "Pool Safety Equipment, Ladders & Rails",
    seoTitle: "Pool Safety Equipment, Ladders & Rails | Pool Supply Wholesalers",
    metaDescription:
      "Pool ladders, handrails, deck equipment and safety products for residential and commercial pools.",
    intro:
      "Safety and access equipment helps swimmers enter and exit pools and supports facility compliance. Commercial facilities should verify requirements from local health departments, building codes and applicable accessibility regulations before selecting equipment.",
    subcategories: ["Ladders", "Handrails", "Deck Products", "Accessibility Equipment"],
    buyingAdvice: [
      {
        title: "Verify load and anchor requirements",
        body: "Check the product's rated load and the deck anchor socket dimensions.",
      },
      {
        title: "Check material for pool chemistry",
        body: "Stainless steel grade and fastener material affect corrosion resistance, especially in salt or heavily chlorinated pools.",
      },
      {
        title: "Confirm code requirements",
        body: "Commercial pools may need specific rail, ladder and accessibility equipment. Consult your authority having jurisdiction.",
      },
    ],
    faqs: [
      {
        q: "Do commercial pools need an accessible means of entry?",
        a: "Many public pools are subject to accessibility requirements. Consult the applicable regulations and your local authority for details on your facility.",
      },
      {
        q: "How do I choose a ladder size?",
        a: "Measure the deck anchor spacing and required wall height, then compare it with the ladder's specifications.",
      },
    ],
    related: ["pool-chemicals", "pool-plumbing-and-parts", "pool-lights"],
    facets: [
      {
        name: "Product Type",
        options: [
          { label: "Ladders", value: "Ladder" },
          { label: "Handrails", value: "Rail" },
          { label: "Deck Products", value: "Deck" },
        ],
      },
    ],
  },
};

/** All 17 Phase 5 landing slugs, in display order */
export const LANDING_SLUGS = Object.keys(CATEGORY_LANDINGS);

export function getCategoryLanding(slug: string): CategoryLanding | null {
  return CATEGORY_LANDINGS[(slug || "").toLowerCase()] || null;
}

