import type { RsvpRecord, SheetConfig } from './firebase';

const SHEETS_API_BASE = 'https://sheets.googleapis.com/v4/spreadsheets';

export interface SheetApiError extends Error {
  status?: number;
}

function makeSheetError(message: string, status?: number): SheetApiError {
  const err = new Error(message) as SheetApiError;
  err.status = status;
  return err;
}

/**
 * Extracts a Google Sheets spreadsheet ID from either a full URL or raw ID.
 */
export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) {
    return null;
  }

  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]{10,128})/);
  if (urlMatch && urlMatch[1]) {
    return urlMatch[1];
  }

  if (/^[a-zA-Z0-9_-]{10,128}$/.test(trimmed)) {
    return trimmed;
  }

  return null;
}

function buildRowsFromRsvps(records: RsvpRecord[]): (string | number)[][] {
  const header = [
    'Full Name',
    'Email',
    'Attendance',
    'Guest Count',
    'Notes',
    'Submitted At',
    'RSVP ID',
  ];

  const rows = records.map((record) => {
    const statusLabel =
      record.attending === 'yes'
        ? 'Attending'
        : record.attending === 'no'
        ? 'Declined'
        : 'Not Specified';

    return [
      record.fullName,
      record.email,
      statusLabel,
      record.guestCount,
      record.notes,
      record.submittedAt ? record.submittedAt.toISOString() : '',
      record.id,
    ];
  });

  return [header, ...rows];
}

export async function getSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<{ spreadsheetTitle: string; firstTabTitle: string; spreadsheetUrl: string }> {
  const res = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}?fields=properties.title,sheets.properties.title,spreadsheetUrl`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw makeSheetError(`Sheets metadata fetch failed (${res.status}): ${detail}`, res.status);
  }

  const data = (await res.json()) as {
    properties?: { title?: string };
    spreadsheetUrl?: string;
    sheets?: { properties?: { title?: string } }[];
  };

  const firstTabTitle = data.sheets?.[0]?.properties?.title;
  if (!firstTabTitle) {
    throw makeSheetError('No tabs found inside this spreadsheet.', 400);
  }

  return {
    spreadsheetTitle: data.properties?.title || 'Wedding RSVPs',
    firstTabTitle,
    spreadsheetUrl:
      data.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
  };
}

export async function createRsvpSpreadsheet(
  accessToken: string,
  title: string
): Promise<SheetConfig> {
  const res = await fetch(SHEETS_API_BASE, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title },
      sheets: [
        {
          properties: {
            title: 'RSVPs',
            gridProperties: { frozenRowCount: 1 },
          },
        },
      ],
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw makeSheetError(`Sheets creation failed (${res.status}): ${detail}`, res.status);
  }

  const created = (await res.json()) as {
    spreadsheetId: string;
    spreadsheetUrl?: string;
    properties?: { title?: string };
  };

  return {
    spreadsheetId: created.spreadsheetId,
    spreadsheetUrl:
      created.spreadsheetUrl ||
      `https://docs.google.com/spreadsheets/d/${created.spreadsheetId}/edit`,
    sheetTitle: created.properties?.title || title,
    updatedAt: new Date(),
  };
}

export async function syncRsvpsToSpreadsheet(
  accessToken: string,
  spreadsheetId: string,
  records: RsvpRecord[]
): Promise<{ sheetTitle: string; spreadsheetUrl: string; rowCount: number }> {
  // Never hardcode "Sheet1": fetch actual first tab title first per Google Sheets API best practices
  const meta = await getSpreadsheetMetadata(accessToken, spreadsheetId);
  const safeTab = meta.firstTabTitle.replace(/'/g, "''");
  const clearRange = `'${safeTab}'!A:G`;

  const clearRes = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(clearRange)}:clear`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  );

  if (!clearRes.ok) {
    const detail = await clearRes.text().catch(() => '');
    throw makeSheetError(`Sheets clear failed (${clearRes.status}): ${detail}`, clearRes.status);
  }

  const values = buildRowsFromRsvps(records);
  const writeRange = `'${safeTab}'!A1:G${values.length}`;

  const updateRes = await fetch(
    `${SHEETS_API_BASE}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(
      writeRange
    )}?valueInputOption=RAW`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range: writeRange,
        majorDimension: 'ROWS',
        values,
      }),
    }
  );

  if (!updateRes.ok) {
    const detail = await updateRes.text().catch(() => '');
    throw makeSheetError(`Sheets write failed (${updateRes.status}): ${detail}`, updateRes.status);
  }

  return {
    sheetTitle: meta.spreadsheetTitle,
    spreadsheetUrl: meta.spreadsheetUrl,
    rowCount: records.length,
  };
}
