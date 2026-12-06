import type { ResolvedDocument } from './document-template-model'
import './document-template-editor.css'

export function DocumentReportPreview({ document, logoUrl }: {
  document: ResolvedDocument
  logoUrl?: string | null
}) {
  return <article className="document-preview" aria-label="Vista previa del documento">
    {document.map((node, index) => {
      if (node.type === 'table') return <div className="grade-table-wrap" key={index}>
        <table><thead><tr>{node.headers.map((header, col) => <th key={col} scope="col">{header}</th>)}</tr></thead>
          <tbody>{node.rows.map((row, i) => <tr key={i}>{row.map((cell, col) => <td key={col}>{cell ?? '—'}</td>)}</tr>)}</tbody>
        </table>
      </div>
      if (node.type === 'logo') return logoUrl ? <img key={index} src={logoUrl} alt="Logotipo institucional" /> : null
      if (node.type === 'signature') return <p key={index}>________________________<br />Firma y sello</p>
      if (node.type === 'page_break') return <hr key={index} className="document-preview-page-break" aria-label="Salto de página" />
      if (node.type === 'divider') return <hr key={index} />
      if (node.type === 'space') return <div key={index} style={{ height: '1.4rem' }} aria-hidden="true" />
      if (node.type !== 'paragraph') return null
      const Tag = node.style === 'title' ? 'h4' : node.style === 'heading' ? 'h5' : node.style === 'small' ? 'small' : 'p'
      return <Tag key={index} style={{ textAlign: node.align, whiteSpace: 'pre-wrap', display: 'block' }}>
        {node.runs.map((run, i) => 'text' in run ? <span key={i} style={{
          fontWeight: run.marks?.includes('bold') ? 700 : undefined,
          fontStyle: run.marks?.includes('italic') ? 'italic' : undefined,
          textDecoration: run.marks?.includes('underline') ? 'underline' : undefined,
        }}>{run.text}</span> : null)}
      </Tag>
    })}
  </article>
}
