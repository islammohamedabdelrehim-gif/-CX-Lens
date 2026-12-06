import {
  VisualAnswerCardData,
  BoardroomBriefData,
  SimulatorConfig,
} from '../data/cxTelemetry';

function escapeXml(value: string | number): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function triggerExcelDownload(xmlContent: string, filename: string) {
  const blob = new Blob([xmlContent], {
    type: 'application/vnd.ms-excel;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const EXCEL_STYLES = `
  <Styles>
    <Style ss:ID="Default" ss:Name="Normal">
      <Alignment ss:Vertical="Center"/>
      <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#1E293B"/>
    </Style>
    <Style ss:ID="BrandBanner">
      <Alignment ss:Horizontal="Left" ss:Vertical="Center"/>
      <Font ss:FontName="Calibri" ss:Size="14" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#E60000" ss:Pattern="Solid"/>
    </Style>
    <Style ss:ID="SubBanner">
      <Alignment ss:Horizontal="Left" ss:Vertical="Center"/>
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#E2E8F0"/>
      <Interior ss:Color="#131418" ss:Pattern="Solid"/>
    </Style>
    <Style ss:ID="KpiLabel">
      <Alignment ss:Horizontal="Left" ss:Vertical="Center"/>
      <Font ss:FontName="Calibri" ss:Size="9" ss:Bold="1" ss:Color="#94A3B8"/>
      <Interior ss:Color="#1E2028" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#334155"/>
      </Borders>
    </Style>
    <Style ss:ID="KpiValue">
      <Alignment ss:Horizontal="Left" ss:Vertical="Center"/>
      <Font ss:FontName="Calibri" ss:Size="12" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#131418" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#E60000"/>
      </Borders>
    </Style>
    <Style ss:ID="TableHeader">
      <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#1F2937" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#E60000"/>
      </Borders>
    </Style>
    <Style ss:ID="CellText">
      <Alignment ss:Horizontal="Left" ss:Vertical="Center" ss:WrapText="1"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
      </Borders>
    </Style>
    <Style ss:ID="CellNum">
      <Alignment ss:Horizontal="Right" ss:Vertical="Center"/>
      <NumberFormat ss:Format="0.0"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
      </Borders>
    </Style>
    <Style ss:ID="CellInt">
      <Alignment ss:Horizontal="Right" ss:Vertical="Center"/>
      <NumberFormat ss:Format="#,##0"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
      </Borders>
    </Style>
    <Style ss:ID="CellPct">
      <Alignment ss:Horizontal="Right" ss:Vertical="Center"/>
      <NumberFormat ss:Format="0.0%"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
      </Borders>
    </Style>
    <Style ss:ID="StatusCritical">
      <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#B91C1C"/>
      <Interior ss:Color="#FEE2E2" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#FCA5A5"/>
      </Borders>
    </Style>
    <Style ss:ID="StatusWarning">
      <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#92400E"/>
      <Interior ss:Color="#FEF3C7" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#FCD34D"/>
      </Borders>
    </Style>
    <Style ss:ID="StatusNominal">
      <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#065F46"/>
      <Interior ss:Color="#D1FAE5" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#6EE7B7"/>
      </Borders>
    </Style>
    <Style ss:ID="TotalRow">
      <Alignment ss:Horizontal="Right" ss:Vertical="Center"/>
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#0F172A"/>
      <Interior ss:Color="#F1F5F9" ss:Pattern="Solid"/>
      <NumberFormat ss:Format="#,##0"/>
      <Borders>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#1F2937"/>
      </Borders>
    </Style>
    <Style ss:ID="TotalLabel">
      <Alignment ss:Horizontal="Left" ss:Vertical="Center"/>
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#0F172A"/>
      <Interior ss:Color="#F1F5F9" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#1F2937"/>
      </Borders>
    </Style>
    <Style ss:ID="VocBox">
      <Alignment ss:Horizontal="Right" ss:Vertical="Center" ss:WrapText="1"/>
      <Font ss:FontName="Arial" ss:Size="10" ss:Italic="1" ss:Color="#1E293B"/>
      <Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CBD5E1"/>
      </Borders>
    </Style>
  </Styles>
`;

/**
 * Exports a Visual Answer Card (or Simulator) as a formatted Excel (.xls) workbook
 * containing styled Vodafone Egypt KPI summary headers, color-coded tables, and live Excel formulas.
 */
export function exportVisualCardToExcel(
  card: VisualAnswerCardData,
  simulatorReductionPercent?: number
) {
  const dateStamp = new Date().toISOString().slice(0, 10);
  const safeSlug = card.productScope.toLowerCase().replace(/[^a-z0-9]+/g, '_');

  let dataRowsXml = '';
  let tableHeaderXml = '';

  if (card.visualType === 'simulator' && card.simulatorConfig) {
    const sim: SimulatorConfig = card.simulatorConfig;
    const pctDecimal = (simulatorReductionPercent ?? sim.defaultPercent) / 100;

    tableHeaderXml = `
      <Row ss:Height="26">
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Simulation Scenario</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Leakage Reduction %</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Baseline Monthly Calls</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Monthly Calls Saved (Formula)</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Projected FCR % (Formula)</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Projected tNPS (Formula)</Data></Cell>
      </Row>
    `;

    const scenarios = [
      { name: 'Conservative Containment (10%)', pct: 0.1, style: 'StatusWarning' },
      { name: 'Selected Live Model', pct: pctDecimal, style: 'StatusNominal' },
      { name: 'Stretch Target (30%)', pct: 0.3, style: 'StatusNominal' },
      { name: 'Aggressive Containment (40%)', pct: 0.4, style: 'StatusNominal' },
    ];

    dataRowsXml = scenarios
      .map(
        (sc) => `
      <Row ss:Height="22">
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(sc.name)}</Data></Cell>
        <Cell ss:StyleID="CellPct"><Data ss:Type="Number">${sc.pct.toFixed(2)}</Data></Cell>
        <Cell ss:StyleID="CellInt"><Data ss:Type="Number">${sim.baseMonthlyLeakageCalls}</Data></Cell>
        <Cell ss:StyleID="CellInt" ss:Formula="=-ROUND(RC[-2]*RC[-1],0)"><Data ss:Type="Number">${-Math.round(sim.baseMonthlyLeakageCalls * sc.pct)}</Data></Cell>
        <Cell ss:StyleID="CellNum" ss:Formula="=ROUND(${sim.currentFcr}+(RC[-3]*10*${sim.fcrLiftFactorPer10Pct}),1)"><Data ss:Type="Number">${(sim.currentFcr + sc.pct * 10 * sim.fcrLiftFactorPer10Pct).toFixed(1)}</Data></Cell>
        <Cell ss:StyleID="${sc.style}" ss:Formula="=ROUND(${sim.currentTnps}+(RC[-4]*10*${sim.tnpsLiftFactorPer10Pct}),1)"><Data ss:Type="Number">${(sim.currentTnps + sc.pct * 10 * sim.tnpsLiftFactorPer10Pct).toFixed(1)}</Data></Cell>
      </Row>
    `
      )
      .join('');

    dataRowsXml += `
      <Row ss:Height="24">
        <Cell ss:StyleID="TotalLabel"><Data ss:Type="String">Average Across Scenarios (Formula)</Data></Cell>
        <Cell ss:StyleID="CellPct" ss:Formula="=AVERAGE(R[-4]C:R[-1]C)"><Data ss:Type="Number">0.26</Data></Cell>
        <Cell ss:StyleID="TotalRow" ss:Formula="=AVERAGE(R[-4]C:R[-1]C)"><Data ss:Type="Number">${sim.baseMonthlyLeakageCalls}</Data></Cell>
        <Cell ss:StyleID="TotalRow" ss:Formula="=AVERAGE(R[-4]C:R[-1]C)"><Data ss:Type="Number">${-Math.round(sim.baseMonthlyLeakageCalls * 0.26)}</Data></Cell>
        <Cell ss:StyleID="CellNum" ss:Formula="=AVERAGE(R[-4]C:R[-1]C)"><Data ss:Type="Number">${(sim.currentFcr + 2.0).toFixed(1)}</Data></Cell>
        <Cell ss:StyleID="CellNum" ss:Formula="=AVERAGE(R[-4]C:R[-1]C)"><Data ss:Type="Number">${(sim.currentTnps + 3.0).toFixed(1)}</Data></Cell>
      </Row>
    `;
  } else if (card.visualType === 'comparison' && card.comparisonRows) {
    tableHeaderXml = `
      <Row ss:Height="26">
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">CX Diagnostic Metric</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">RED Postpaid</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Flex Hybrid</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Numeric Variance (Formula)</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Status Flag (Formula)</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Executive Note</Data></Cell>
      </Row>
    `;

    dataRowsXml = card.comparisonRows
      .map((row) => {
        const pVal = row.primaryNumeric ?? 0;
        const sVal = row.secondaryNumeric ?? 0;
        const statusStyle =
          row.status === 'critical'
            ? 'StatusCritical'
            : row.status === 'warning'
            ? 'StatusWarning'
            : 'StatusNominal';

        return `
      <Row ss:Height="22">
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(row.metric)}</Data></Cell>
        <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${pVal}</Data></Cell>
        <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${sVal}</Data></Cell>
        <Cell ss:StyleID="CellNum" ss:Formula="=RC[-2]-RC[-1]"><Data ss:Type="Number">${(pVal - sVal).toFixed(2)}</Data></Cell>
        <Cell ss:StyleID="${statusStyle}" ss:Formula="=IF(ABS(RC[-1])&gt;5,&quot;CRITICAL GAP&quot;,&quot;WATCH&quot;)"><Data ss:Type="String">${row.status.toUpperCase()}</Data></Cell>
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(row.variance)}</Data></Cell>
      </Row>
        `;
      })
      .join('');
  } else if (card.bars && card.bars.length > 0) {
    tableHeaderXml = `
      <Row ss:Height="26">
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Journey / Driver</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Sub-Journey Detail</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Actual (%)</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">MIS Target (%)</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Variance vs Target (Formula)</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Monthly Volume</Data></Cell>
      </Row>
    `;

    dataRowsXml = card.bars
      .map((bar) => {
        const target = bar.target ?? 0;
        const calls = bar.monthlyCalls ?? 0;
        const statusStyle =
          bar.severity === 'critical'
            ? 'StatusCritical'
            : bar.severity === 'warning'
            ? 'StatusWarning'
            : 'StatusNominal';

        return `
      <Row ss:Height="22">
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(bar.label)}</Data></Cell>
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(bar.sublabel ?? '')}</Data></Cell>
        <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${bar.value}</Data></Cell>
        <Cell ss:StyleID="CellNum"><Data ss:Type="Number">${target}</Data></Cell>
        <Cell ss:StyleID="${statusStyle}" ss:Formula="=RC[-2]-RC[-1]"><Data ss:Type="Number">${(bar.value - target).toFixed(1)}</Data></Cell>
        <Cell ss:StyleID="CellInt"><Data ss:Type="Number">${calls}</Data></Cell>
      </Row>
        `;
      })
      .join('');

    const rowCount = card.bars.length;
    const totalCalls = card.bars.reduce((acc, b) => acc + (b.monthlyCalls ?? 0), 0);

    dataRowsXml += `
      <Row ss:Height="24">
        <Cell ss:StyleID="TotalLabel"><Data ss:Type="String">Total / Average Telemetry (Live Formula)</Data></Cell>
        <Cell ss:StyleID="TotalLabel"><Data ss:Type="String">Vodafone Egypt MIS Warehouse</Data></Cell>
        <Cell ss:StyleID="CellNum" ss:Formula="=AVERAGE(R[-${rowCount}]C:R[-1]C)"><Data ss:Type="Number">0</Data></Cell>
        <Cell ss:StyleID="CellNum" ss:Formula="=AVERAGE(R[-${rowCount}]C:R[-1]C)"><Data ss:Type="Number">0</Data></Cell>
        <Cell ss:StyleID="CellNum" ss:Formula="=RC[-2]-RC[-1]"><Data ss:Type="Number">0</Data></Cell>
        <Cell ss:StyleID="TotalRow" ss:Formula="=SUM(R[-${rowCount}]C:R[-1]C)"><Data ss:Type="Number">${totalCalls}</Data></Cell>
      </Row>
    `;
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  ${EXCEL_STYLES}
  <Worksheet ss:Name="CX Lens Dashboard">
    <Table>
      <Column ss:Width="230"/>
      <Column ss:Width="175"/>
      <Column ss:Width="115"/>
      <Column ss:Width="125"/>
      <Column ss:Width="145"/>
      <Column ss:Width="145"/>

      <Row ss:Height="32">
        <Cell ss:MergeAcross="5" ss:StyleID="BrandBanner">
          <Data ss:Type="String">VODAFONE EGYPT · CX &amp; STRATEGIC PROGRAMS — CX LENS EXECUTIVE DASHBOARD</Data>
        </Cell>
      </Row>
      <Row ss:Height="22">
        <Cell ss:MergeAcross="5" ss:StyleID="SubBanner">
          <Data ss:Type="String">Query: ${escapeXml(card.queryTitle)}  |  Scope: ${escapeXml(card.productScope)}  |  Generated: ${dateStamp}</Data>
        </Cell>
      </Row>

      <Row ss:Height="18">
        <Cell ss:StyleID="KpiLabel"><Data ss:Type="String">PRODUCT SCOPE</Data></Cell>
        <Cell ss:StyleID="KpiLabel"><Data ss:Type="String">HEADLINE FINDING</Data></Cell>
        <Cell ss:MergeAcross="2" ss:StyleID="KpiLabel"><Data ss:Type="String">TELEMETRY SOURCE</Data></Cell>
        <Cell ss:StyleID="KpiLabel"><Data ss:Type="String">CONFIDENCE</Data></Cell>
      </Row>
      <Row ss:Height="24">
        <Cell ss:StyleID="KpiValue"><Data ss:Type="String">${escapeXml(card.productScope)}</Data></Cell>
        <Cell ss:StyleID="KpiValue"><Data ss:Type="String">${escapeXml(card.bottomLineHighlight)}</Data></Cell>
        <Cell ss:MergeAcross="2" ss:StyleID="KpiValue"><Data ss:Type="String">${escapeXml(card.timestamp)}</Data></Cell>
        <Cell ss:StyleID="KpiValue"><Data ss:Type="String">${escapeXml(card.confidenceTag)}</Data></Cell>
      </Row>

      <Row ss:Height="12"/>
      ${tableHeaderXml}
      ${dataRowsXml}
      <Row ss:Height="12"/>

      <Row ss:Height="22">
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Executive Synthesis</Data></Cell>
        <Cell ss:MergeAcross="4" ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(card.bottomLine)}</Data></Cell>
      </Row>
      <Row ss:Height="28">
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">VoC Arabic Evidence</Data></Cell>
        <Cell ss:MergeAcross="4" ss:StyleID="VocBox"><Data ss:Type="String">${escapeXml(card.vocProof.arabicQuote)}</Data></Cell>
      </Row>
    </Table>
  </Worksheet>
</Workbook>`;

  triggerExcelDownload(xml, `Vodafone_CX_Lens_${safeSlug}_${dateStamp}.xls`);
}

/**
 * Exports a 1-Click Boardroom Brief as a formatted Excel (.xls) executive workbook with live formulas.
 */
export function exportBoardroomBriefToExcel(brief: BoardroomBriefData) {
  const dateStamp = new Date().toISOString().slice(0, 10);
  const safeSlug = brief.productScope.toLowerCase().replace(/[^a-z0-9]+/g, '_');

  const fcrNum = parseFloat(brief.overallFcr) || 65;
  const fcrTargetNum = parseFloat(brief.fcrTarget) || 68;
  const tnpsNum = parseFloat(brief.overallTnps) || 54;
  const repeatNum = parseFloat(brief.repetitionRate) || 1.6;

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  ${EXCEL_STYLES}
  <Worksheet ss:Name="Boardroom Brief">
    <Table>
      <Column ss:Width="170"/>
      <Column ss:Width="240"/>
      <Column ss:Width="115"/>
      <Column ss:Width="115"/>
      <Column ss:Width="125"/>
      <Column ss:Width="240"/>

      <Row ss:Height="32">
        <Cell ss:MergeAcross="5" ss:StyleID="BrandBanner">
          <Data ss:Type="String">VODAFONE EGYPT · 1-CLICK BOARDROOM BRIEF (${escapeXml(brief.productScope.toUpperCase())})</Data>
        </Cell>
      </Row>
      <Row ss:Height="22">
        <Cell ss:MergeAcross="5" ss:StyleID="SubBanner">
          <Data ss:Type="String">${escapeXml(brief.periodLabel)}  |  Exported ${dateStamp}</Data>
        </Cell>
      </Row>

      <Row ss:Height="18">
        <Cell ss:StyleID="KpiLabel"><Data ss:Type="String">ACTUAL FCR %</Data></Cell>
        <Cell ss:StyleID="KpiLabel"><Data ss:Type="String">MIS FCR TARGET %</Data></Cell>
        <Cell ss:StyleID="KpiLabel"><Data ss:Type="String">FCR GAP (FORMULA)</Data></Cell>
        <Cell ss:StyleID="KpiLabel"><Data ss:Type="String">SEGMENT tNPS</Data></Cell>
        <Cell ss:StyleID="KpiLabel"><Data ss:Type="String">REPETITION RATE</Data></Cell>
        <Cell ss:StyleID="KpiLabel"><Data ss:Type="String">STATUS FLAG (FORMULA)</Data></Cell>
      </Row>
      <Row ss:Height="24">
        <Cell ss:StyleID="KpiValue"><Data ss:Type="Number">${fcrNum}</Data></Cell>
        <Cell ss:StyleID="KpiValue"><Data ss:Type="Number">${fcrTargetNum}</Data></Cell>
        <Cell ss:StyleID="StatusCritical" ss:Formula="=RC[-2]-RC[-1]"><Data ss:Type="Number">${(fcrNum - fcrTargetNum).toFixed(1)}</Data></Cell>
        <Cell ss:StyleID="KpiValue"><Data ss:Type="Number">${tnpsNum}</Data></Cell>
        <Cell ss:StyleID="KpiValue"><Data ss:Type="Number">${repeatNum}</Data></Cell>
        <Cell ss:StyleID="StatusCritical" ss:Formula="=IF(RC[-3]&lt;0,&quot;ACTION REQUIRED&quot;,&quot;ON TRACK&quot;)"><Data ss:Type="String">ACTION REQUIRED</Data></Cell>
      </Row>

      <Row ss:Height="12"/>
      <Row ss:Height="26">
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Boardroom Quadrant</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Item / Driver</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Metric</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">vs Target</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Signal</Data></Cell>
        <Cell ss:StyleID="TableHeader"><Data ss:Type="String">Operational Detail</Data></Cell>
      </Row>

      ${brief.topWins
        .map(
          (w) => `
      <Row ss:Height="24">
        <Cell ss:StyleID="CellText"><Data ss:Type="String">Top Win vs MIS Target</Data></Cell>
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(w.title)}</Data></Cell>
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(w.metricValue)}</Data></Cell>
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(w.vsTarget)}</Data></Cell>
        <Cell ss:StyleID="StatusNominal"><Data ss:Type="String">WIN</Data></Cell>
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(w.detail)}</Data></Cell>
      </Row>`
        )
        .join('')}

      ${brief.topRedFlags
        .map(
          (f) => `
      <Row ss:Height="24">
        <Cell ss:StyleID="CellText"><Data ss:Type="String">Top Red Flag</Data></Cell>
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(f.title)}</Data></Cell>
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(f.metricValue)}</Data></Cell>
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(f.vsTarget)}</Data></Cell>
        <Cell ss:StyleID="StatusCritical"><Data ss:Type="String">RED FLAG</Data></Cell>
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(f.detail)}</Data></Cell>
      </Row>`
        )
        .join('')}

      <Row ss:Height="24">
        <Cell ss:StyleID="CellText"><Data ss:Type="String">Biggest Self-Service Leakage</Data></Cell>
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(brief.biggestLeakageDriver.channelPair)}</Data></Cell>
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(brief.biggestLeakageDriver.leakageRate)}</Data></Cell>
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(brief.biggestLeakageDriver.monthlyVolume)}</Data></Cell>
        <Cell ss:StyleID="StatusWarning"><Data ss:Type="String">LEAKAGE</Data></Cell>
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(brief.biggestLeakageDriver.rootCause)}</Data></Cell>
      </Row>

      <Row ss:Height="24">
        <Cell ss:StyleID="CellText"><Data ss:Type="String">Recommended Priority Action</Data></Cell>
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(brief.recommendedPriorityAction.actionTitle)}</Data></Cell>
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(brief.recommendedPriorityAction.timeline)}</Data></Cell>
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(brief.recommendedPriorityAction.ownerSquad)}</Data></Cell>
        <Cell ss:StyleID="StatusNominal"><Data ss:Type="String">PRIORITY</Data></Cell>
        <Cell ss:StyleID="CellText"><Data ss:Type="String">${escapeXml(brief.recommendedPriorityAction.expectedImpact)}</Data></Cell>
      </Row>
    </Table>
  </Worksheet>
</Workbook>`;

  triggerExcelDownload(xml, `Vodafone_Boardroom_Brief_${safeSlug}_${dateStamp}.xls`);
}
