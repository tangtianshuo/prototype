FAMILIES = {
    "quadcopter": ("Quadcopters", "Carbon-fiber multirotors for industrial imaging and configurable sensor payloads."),
    "hexacopter": ("Hexacopters", "Six-rotor platforms for larger sensors and industrial cargo."),
    "tethered": ("Tethered UAVs", "Ground-powered aircraft for extended observation from a fixed site."),
    "compound-wing": ("Compound-wing VTOL", "Vertical takeoff and fixed-wing cruise for wide-area survey work."),
    "agricultural": ("Agricultural UAVs", "Foldable multirotors with quick-release tanks for crop protection."),
}

# Each entry carries the printed catalog page. Test conditions are retained where given.
PRODUCT_ROWS = [
    ("HCV_Q20", "quadcopter", 8, "Full carbon-fiber quadcopter with configurable landing gear and payloads.", [("Maximum takeoff weight", "20 kg"), ("Typical payload", "5 kg"), ("Maximum payload", "10 kg"), ("No-load flight time", "Up to 30 min"), ("Wheelbase", "950 mm")]),
    ("HCV_Q5A", "quadcopter", 7, "Compact quadcopter with a molded carbon-fiber airframe.", [("Maximum takeoff weight", "6 kg"), ("Maximum payload", "2 kg"), ("Catalog flight time", "30 min"), ("Wheelbase", "550 mm")]),
    ("HCV_Q6A", "quadcopter", 7, "Carbon-fiber multirotor with a configurable camera and flight setup.", [("Takeoff weight", "6 kg"), ("Maximum payload", "3 kg"), ("Catalog flight time", "30 min"), ("Wheelbase", "680 mm")]),
    ("HCV_Q20B", "quadcopter", 8, "Carbon-fiber quadcopter with configurable landing gear and camera options.", [("Maximum takeoff weight", "20 kg"), ("Typical payload", "2 kg"), ("Maximum payload", "5 kg"), ("No-load flight time", "Up to 30 min"), ("Wheelbase", "1300 mm")]),
    ("HCV_Q25", "quadcopter", 8, "Carbon-fiber quadcopter with configurable landing gear and sensor setup.", [("Maximum takeoff weight", "25 kg"), ("Typical payload", "5 kg"), ("Maximum payload", "10 kg"), ("No-load flight time", "Up to 30 min"), ("Wheelbase", "1350 mm")]),
    ("HCV_H15", "hexacopter", 9, "Carbon-fiber hexacopter with metal retractable landing gear.", [("Maximum takeoff weight", "11.5 kg"), ("Maximum payload", "8 kg"), ("No-load flight time", "Up to 30 min"), ("Wheelbase", "960 mm")]),
    ("HCV_H30", "hexacopter", 9, "Carbon-fiber six-rotor platform with configurable landing gear and camera options.", [("Maximum takeoff weight", "30 kg"), ("Maximum payload", "15 kg"), ("No-load flight time", "Up to 30 min"), ("Wheelbase", "1290 mm")]),
    ("HCV_H30B", "hexacopter", 9, "Molded carbon-fiber hexacopter with configurable landing gear and camera options.", [("Maximum takeoff weight", "30 kg"), ("Typical payload", "6 kg"), ("Maximum payload", "12 kg"), ("No-load flight time", "Up to 30 min"), ("Wheelbase", "1280 mm")]),
    ("HCV_H60A", "hexacopter", 11, "Foldable heavy-lift hexacopter designed for cargo transport.", [("Maximum takeoff weight", "55 kg"), ("Typical payload", "14 kg"), ("Maximum payload", "25 kg"), ("Wheelbase", "2100 mm")]),
    ("HCV_H70C", "hexacopter", 12, "Foldable heavy-lift hexacopter with dual GPS.", [("Maximum takeoff weight", "78 kg"), ("Maximum payload", "35 kg"), ("Flight time with 35 kg payload", "Up to 20 min"), ("Wheelbase", "1941 mm")]),
    ("HCV_Q20X", "tethered", 13, "Ground-powered tethered multirotor for extended observation.", [("Maximum takeoff weight", "20 kg"), ("Maximum payload", "2 kg"), ("Continuous operation with tether", "Over 12 h"), ("Standard tether cable", "110 m")]),
    ("HCV_Q25X", "tethered", 13, "Tethered multirotor with a larger sensor payload capacity.", [("Maximum takeoff weight", "32 kg"), ("Maximum payload", "5 kg"), ("Continuous operation with tether", "Over 12 h"), ("Standard tether cable", "110 m")]),
    ("HCV_H30X", "tethered", 13, "Foldable carbon-fiber tethered hexacopter.", [("Maximum takeoff weight", "30 kg"), ("Maximum payload", "8 kg"), ("Continuous operation with tether", "Over 12 h"), ("Standard tether cable", "110 m")]),
    ("HVV_V218", "compound-wing", 23, "Lightweight EPO compound-wing airframe with vertical takeoff.", [("Wingspan", "2180 mm"), ("Maximum takeoff weight", "7 kg"), ("Maximum payload", "1 kg"), ("Catalog flight time", "125 min")]),
    ("HVV_V320", "compound-wing", 25, "Kevlar hybrid-wing airframe with vertical takeoff and internal equipment space.", [("Wingspan", "3200 mm"), ("Maximum takeoff weight", "23 kg"), ("Maximum payload", "4 kg"), ("Catalog flight time", "150 min")]),
    ("HVV_V360", "compound-wing", 25, "Carbon-fiber and composite hybrid wing with internal equipment space.", [("Wingspan", "3600 mm"), ("Maximum takeoff weight", "30 kg"), ("Maximum payload", "10 kg"), ("Flight time with 2.5 kg payload", "260 min")]),
    ("HCV-Q10Z", "agricultural", 27, "Foldable crop-protection quadcopter with a quick-release spray tank.", [("Tank capacity", "10 L"), ("Unloaded endurance", "20 min"), ("Fully loaded endurance", "8 min"), ("Wheelbase", "1605 mm")]),
    ("HCV-Q20Z", "agricultural", 28, "Foldable agricultural aircraft with a quick-release tank and dual-pump distribution.", [("Tank capacity", "20 L"), ("Unloaded endurance", "25 min"), ("Fully loaded endurance", "10 min"), ("Wheelbase", "1625 mm")]),
    ("HCV-Q30Z", "agricultural", 28, "Foldable agricultural aircraft with a 30-liter quick-release spray tank.", [("Tank capacity", "30 L"), ("Unloaded endurance", "20 min"), ("Fully loaded endurance", "8 min"), ("Wheelbase", "2050 mm")]),
    ("HCV-Q50Z", "agricultural", 28, "Foldable agricultural aircraft with a 50-liter quick-release spray tank.", [("Tank capacity", "50 L"), ("Unloaded endurance", "20 min"), ("Fully loaded endurance", "8 min"), ("Wheelbase", "2280 mm")]),
]

SOLUTIONS = {
    "industrial-inspection": ("Industrial inspection", "Power grids, infrastructure and renewable energy assets.", "inspection", "Use aerial visual and thermal imagery to review power lines, insulators, wind turbines and hard-to-reach structures. Define the inspection target and required image detail before selecting a camera or aircraft.", ("Thermal anomaly screening", "Visual asset inspection", "Georeferenced reporting"), "HCV_Q20"),
    "mapping-surveying": ("Mapping & surveying", "Aerial imagery for terrain models, stockpiles and project sites.", "survey", "Plan the survey around coverage, ground resolution and the required deliverable. Aerial photogrammetry and LiDAR can support terrain models, site monitoring and measurements.", ("Photogrammetry", "LiDAR survey planning", "Construction progress"), "HVV_V320"),
    "agriculture-forestry": ("Agriculture & precision farming", "Crop protection and aerial field assessments.", "agriculture", "Use aerial imagery to inspect fields and choose an agricultural aircraft by tank capacity, field size and operating conditions. Check available spraying or spreading configurations for the selected model.", ("Crop scouting", "Spraying configurations", "Field mapping"), "HCV-Q20Z"),
    "public-safety": ("Public safety", "Aerial observation for civil incident response.", "safety", "Give civil response teams a wider view of an incident site. Use aerial imagery for scene assessment, missing-person searches or coordination with teams on the ground.", ("Incident overview", "Search and rescue", "Ground team coordination"), "HCV_Q20X"),
    "emergency-firefighting": ("Emergency & firefighting", "Thermal imagery and site overview during civil response.", "fire", "Help incident teams assess an area from the air and document changing conditions. Thermal imagery can support hotspot assessment when matched to the needs of the response team.", ("Thermal assessment", "Scene documentation", "Search coordination"), "HCV_Q20"),
    "oil-gas-energy": ("Oil, gas & energy", "Routine inspection across pipelines and energy assets.", "energy", "Plan visual and thermal inspections for pipelines, facilities, solar arrays and wind sites. Where methane monitoring is required, confirm the appropriate sensor and coverage before selecting the platform.", ("Pipeline corridor inspection", "Solar and wind site inspection", "Specialist sensor integration"), "HVV_V320"),
    "forestry-environmental": ("Forestry & environmental", "Document forests, habitats and changing terrain.", "forest", "Use repeat aerial surveys to document canopy condition, habitat changes and land cover. Select imaging and survey coverage according to the environment and the data needed for comparison.", ("Forest condition surveys", "Habitat monitoring", "Land-cover mapping"), "HVV_V218"),
    "marine-water": ("Marine & water conservancy", "Aerial surveys of waterways and coastal infrastructure.", "marine", "Survey shorelines, reservoirs and water infrastructure from above. Share the survey area, weather conditions and required image detail when discussing the aircraft and sensor configuration.", ("Shoreline surveys", "Reservoir monitoring", "Water infrastructure inspection"), "HCV_Q20"),
}

FAQS = [
    ("How should I compare payload and flight time?", "Compare each aircraft under the stated test conditions. The HCV_Q20 lists up to 30 minutes without load. Share the sensor or cargo weight with UAVIVO for a configuration review."),
    ("How do I check weather resistance?", "Check the IP rating on the individual product page. Confirm rain, temperature and wind limits for your exact configuration before operating."),
    ("Can I configure cameras or other sensors?", "Camera and payload options vary by aircraft. Share sensor mass, mounting and data requirements with the team before selecting a platform."),
    ("What support is available?", "The catalog lists consultation, solution design, implementation training and remote or on-site technical support. Ask for the service and warranty terms that apply to your order."),
    ("How do international battery shipping and trade terms work?", "Ask UAVIVO to confirm battery documentation, shipping arrangements, spare parts availability and trade terms for your destination and order."),
    ("Is the 3D airframe a UAVIVO catalog aircraft?", "The interactive airframe is the STRATA X1 concept from the original 3D prototype. Catalog aircraft have their own product photographs and specification sheets."),
]

PARTS = {
    "propulsion": ("Rotors & motors", "Four independent motor assemblies with removable two-blade rotors."),
    "airframe": ("Airframe & battery", "The top shell and quick-release battery lift away from the central chassis."),
    "flight": ("Flight controller", "The controller sits inside the central electronics bay."),
    "imaging": ("Camera gimbal", "The camera and stabilizing bracket separate beneath the nose."),
}
