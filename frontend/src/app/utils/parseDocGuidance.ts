/**
 * Parses the raw_info text from ChromaDB into structured online/offline guidance.
 * 
 * The raw_info format from embedder.py is:
 * Document: Aadhaar Card
 * Needed For Schemes: PM-KISAN, PMFBY, ...
 * Apply Online Website: https://myaadhaar.uidai.gov.in
 * Online Steps: Step1 | Step2 | Step3
 * Offline Office: Nearest Aadhaar Seva Kendra
 * Carry Documents: Address Proof, DOB Proof
 * Fees: Free
 * Time Taken: 5 to 10 working days
 * Helpline: 1947
 */

export interface ParsedOnlineGuidance {
  website: string;
  steps: string[];
  helpline: string;
}

export interface ParsedOfflineGuidance {
  office: string;
  officeType: string;
  carryDocuments: string[];
  fees: string;
  timeTaken: string;
  helpline: string;
}

export interface ParsedDocGuidance {
  documentName: string;
  online: ParsedOnlineGuidance | null;
  offline: ParsedOfflineGuidance | null;
}

function extractField(text: string, fieldName: string): string {
  // Match field patterns like "Apply Online Website: value" across lines
  const patterns = [
    new RegExp(`${fieldName}:\\s*(.+?)(?=\\n|$)`, 'i'),
    new RegExp(`${fieldName}:\\s*(.+?)(?=\\s*[A-Z][a-z]+ [A-Z]|$)`, 'is'),
  ];

  for (const regex of patterns) {
    const match = text.match(regex);
    if (match && match[1]) {
      return match[1].trim();
    }
  }
  return '';
}

export function parseRawInfo(rawInfo: string): ParsedDocGuidance {
  const result: ParsedDocGuidance = {
    documentName: '',
    online: null,
    offline: null,
  };

  if (!rawInfo || rawInfo === 'Information not found') return result;

  try {
    // Try to parse as JSON first (from the new structured backend)
    const data = JSON.parse(rawInfo);
    
    result.documentName = data.document_name || extractField(rawInfo, 'Document');
    
    if (data.apply_online) {
      result.online = {
        website: data.apply_online.website || '',
        steps: data.apply_online.steps || [],
        helpline: data.helpline || '',
      };
    }
    
    if (data.apply_offline) {
      result.offline = {
        office: data.apply_offline.go_to || '',
        officeType: data.apply_offline.office_type || 'government_office',
        carryDocuments: data.apply_offline.carry_documents || [],
        fees: data.apply_offline.fees || 'Free',
        timeTaken: data.apply_offline.time_taken || 'Varies',
        helpline: data.helpline || '',
      };
    }
    
    // If we successfully mapped data from JSON, return it
    if (result.online || result.offline) {
      return result;
    }
  } catch (e) {
    // Fallback to regex parsing for old string formats
  }

  // Extract document name
  result.documentName = extractField(rawInfo, 'Document');

  // Extract online info
  const website = extractField(rawInfo, 'Apply Online Website');
  const stepsRaw = extractField(rawInfo, 'Online Steps');
  const helpline = extractField(rawInfo, 'Helpline');

  if (website && website !== 'No direct online apply') {
    const steps = stepsRaw
      ? stepsRaw.split('|').map((s) => s.trim()).filter(Boolean)
      : [];
    result.online = {
      website,
      steps,
      helpline: helpline || '',
    };
  }

  // Extract offline info
  const office = extractField(rawInfo, 'Offline Office');
  const carryRaw = extractField(rawInfo, 'Carry Documents');
  const fees = extractField(rawInfo, 'Fees');
  const timeTaken = extractField(rawInfo, 'Time Taken');

  if (office) {
    const carryDocuments = carryRaw
      ? carryRaw.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    // Determine office type from name
    let officeType = 'government_office';
    const officeLower = office.toLowerCase();
    if (officeLower.includes('aadhaar') || officeLower.includes('post office')) officeType = 'aadhaar_centre';
    else if (officeLower.includes('tehsil') || officeLower.includes('patwari')) officeType = 'tehsil';
    else if (officeLower.includes('bank') || officeLower.includes('nabard')) officeType = 'bank';
    else if (officeLower.includes('csc')) officeType = 'csc_centre';
    else if (officeLower.includes('agriculture') || officeLower.includes('krishi')) officeType = 'agriculture_office';
    else if (officeLower.includes('block')) officeType = 'block_office';
    else if (officeLower.includes('panchayat')) officeType = 'gram_panchayat';

    result.offline = {
      office,
      officeType,
      carryDocuments,
      fees: fees || 'Free',
      timeTaken: timeTaken || 'Varies',
      helpline: helpline || '',
    };
  }

  return result;
}
