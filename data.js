/**
 * MCA Reference Data: State/ROC Codes (including 2026 splits),
 * Company Ownership Types, NIC 2-Digit Sectors, and Sample Presets.
 */

const CURRENT_YEAR = 2026;

const STATE_CODES = {
  // Standard States & UTs
  AN: 'Andaman & Nicobar Islands',
  AP: 'Andhra Pradesh',
  AR: 'Arunachal Pradesh',
  AS: 'Assam',
  BR: 'Bihar',
  CH: 'Chandigarh',
  CG: 'Chhattisgarh',
  CT: 'Chhattisgarh',
  DD: 'Daman & Diu',
  DL: 'Delhi',
  DN: 'Dadra & Nagar Haveli',
  GA: 'Goa',
  GJ: 'Gujarat',
  HP: 'Himachal Pradesh',
  HR: 'Haryana',
  JH: 'Jharkhand',
  JK: 'Jammu & Kashmir',
  KA: 'Karnataka',
  KL: 'Kerala',
  LA: 'Ladakh',
  LH: 'Ladakh',
  LD: 'Lakshadweep',
  MH: 'Maharashtra',
  ML: 'Meghalaya',
  MN: 'Manipur',
  MP: 'Madhya Pradesh',
  MZ: 'Mizoram',
  NL: 'Nagaland',
  OD: 'Odisha',
  OR: 'Odisha',
  PB: 'Punjab',
  PY: 'Puducherry',
  RJ: 'Rajasthan',
  SK: 'Sikkim',
  TN: 'Tamil Nadu',
  TR: 'Tripura',
  TS: 'Telangana',
  TG: 'Telangana',
  UK: 'Uttarakhand',
  UL: 'Uttarakhand',
  UP: 'Uttar Pradesh',
  UR: 'Uttarakhand (Legacy)',
  UT: 'Uttarakhand',
  WB: 'West Bengal',

  // Regional ROC Codes (Legacy & 2026 Splits)
  PN: 'Maharashtra (ROC Pune)',
  TZ: 'Tamil Nadu (ROC Coimbatore)',
  DC: 'Delhi (ROC Delhi-II, 2026)',
  MR: 'Maharashtra (ROC Mumbai-II, 2026)',
  ME: 'Maharashtra (ROC Nagpur, 2026)',
  UW: 'Uttar Pradesh (ROC UP-II Noida, 2026)',
  WR: 'West Bengal (ROC Kolkata-II, 2026)'
};

const COMPANY_TYPES = {
  PLC: 'Public Limited Company',
  PTC: 'Private Limited Company',
  OPC: 'One Person Company',
  GOI: 'Government of India Company',
  SGC: 'State Government Company',
  FLC: 'Foreign Company (Branch/Liaison)',
  FTC: 'Subsidiary of Foreign Company',
  GAP: 'General Association Public',
  GAT: 'General Association Private',
  NPL: 'Not-for-Profit / Section 8 Company',
  ULL: 'Public Unlimited Company',
  ULT: 'Private Unlimited Company',
  LLC: 'Public Company Limited by Guarantee',
  LTT: 'Private Company Limited by Guarantee'
};

const NIC_SECTORS = {
  '01': 'Agriculture & Farming',
  '02': 'Forestry & Logging',
  '05': 'Fishing & Aquaculture',
  '10': 'Mining of Coal',
  '11': 'Oil & Gas Extraction',
  '15': 'Food & Beverages',
  '17': 'Textiles',
  '18': 'Apparel',
  '21': 'Paper & Paper Products',
  '22': 'Publishing & Printing',
  '24': 'Chemicals & Pharma',
  '25': 'Rubber & Plastics',
  '27': 'Basic Metals & Steel',
  '29': 'Machinery & Equipment',
  '31': 'Electrical Machinery',
  '32': 'Electronics & Telecom Eqpt.',
  '34': 'Motor Vehicles & Auto',
  '40': 'Electricity & Power',
  '45': 'Construction & Infra',
  '50': 'Sale & Repair of Vehicles',
  '51': 'Wholesale Trade',
  '52': 'Retail Trade',
  '55': 'Hotels & Restaurants',
  '60': 'Land Transport',
  '64': 'Telecommunications & Courier',
  '65': 'Banking & Financial Services',
  '66': 'Insurance & Pension',
  '67': 'Financial Auxiliaries',
  '70': 'Real Estate',
  '72': 'IT, Software & Computer Services',
  '73': 'Research & Development',
  '74': 'Other Business Activities',
  '80': 'Education',
  '85': 'Healthcare & Social Work',
  '92': 'Media, Sports & Entertainment',
  '93': 'Other Service Activities'
};

const PRESETS = {
  mixed: [
    'L17110MH1973PLC019786',
    'U72200KA2006PTC041234',
    'AAA-1234',
    'U74999DL2020OPC365001',
    'U85100MH2018NPL309999',
    'U40100DL1975GOI007966',
    'L17110MH1973PLC019786',
    'X17110MH1973PLC019786',
    'L17110ZZ1973PLC019786',
    'AAA1234',
    'SHORT-123'
  ],
  giants: [
    'L17110MH1973PLC019786',
    'L22210MH1995PLC084781',
    'L65920MH1994PLC080618',
    'L85110KA1981PLC013115',
    'L65110GJ1994PLC021012',
    'L15140MH1933PLC002030',
    'L16005WB1910PLC001985',
    'L74899DL1995PLC070609'
  ],
  roc2026: [
    'U72900DC2026PTC001234',
    'U65999MR2026PTC005678',
    'U45200ME2026PTC009012',
    'U74999UW2026PTC012345',
    'U51909WR2026PTC003456'
  ],
  ocr: [
    ' l17110mh1973plc019786 ',
    'L1711OMH1973PLC019786',
    'U72200KA2006PTC04123O',
    'aaa-1234',
    'AAB-5678 ',
    'L17110MH2030PLC019786'
  ]
};
