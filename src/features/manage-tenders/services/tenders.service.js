// Mock Organization Data
const mockOrganization = {
  org_name: "Namaa Real Estate Development & Investment Co.",
  tax_number: "300456789012303",
  email: "tenders@namaa-development.sa"
};

// Mock Tenders Array
const mockTenders = [
  {
    tender_number: "TND-2026-001",
    title: "Construction of Smart Residential Villa Complex in Riyadh",
    description: "Design, construction, and supply of smart systems for a gated residential community comprising 45 luxury villas in North Riyadh.",
    estimated_value: 45000000,
    currency: "SAR",
    execution_period: "24 Months",
    status: "PUBLISHED"
  },
  {
    tender_number: "TND-2026-002",
    title: "Upgrade & Development of Platform Software Infrastructure",
    description: "Backend systems, database development, and cloud migration to hybrid infrastructure ensuring high security and performance.",
    estimated_value: 3200000,
    currency: "SAR",
    execution_period: "8 Months",
    status: "EVALUATING"
  },
  {
    tender_number: "TND-2026-003",
    title: "Supply & Installation of Smart Sensors and IoT Devices",
    description: "Procurement, installation, and commissioning of environmental monitoring sensors for company factories in Jeddah 2nd Industrial City.",
    estimated_value: 850000,
    currency: "USD",
    execution_period: "6 Months",
    status: "DRAFT"
  },
  {
    tender_number: "TND-2026-004",
    title: "Awarding of Smart Landscaping & Green Spaces Development",
    description: "Design and execution of eco-friendly smart irrigation and landscaping to enhance sustainability at the administrative complex.",
    estimated_value: 1200000,
    currency: "SAR",
    execution_period: "12 Months",
    status: "AWARDED"
  },
  {
    tender_number: "TND-2026-005",
    title: "Engineering Consultancy Services for New Residential Project",
    description: "Review and auditing of blueprints, bill of quantities (BOQ), and site supervision for the new Jeddah Towers residential project.",
    estimated_value: 950000,
    currency: "SAR",
    execution_period: "18 Months",
    status: "PUBLISHED"
  }
];

export const tendersService = {
  /**
   * Fetch publisher organization details (ORGANIZATION)
   * @returns {Promise<{org_name: string, tax_number: string, email: string}>}
   */
  getOrgDetails: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({ ...mockOrganization });
      }, 500);
    });
  },

  /**
   * Fetch list of all organization tenders (TENDER)
   * @returns {Promise<Array<{tender_number: string, title: string, description: string, estimated_value: number, currency: string, execution_period: string, status: string}>>}
   */
  getAllTenders: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve([...mockTenders]);
      }, 700);
    });
  }
};
