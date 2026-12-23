import React from 'react';
import { Attachments } from './Attachments';
import { BoletimDoc } from './BoletimDoc';
import { DepoimentoDoc } from './DepoimentoDoc';
import { LaudoPericialDoc } from './LaudoPericialDoc';
import { RegistroDigitalDoc } from './RegistroDigitalDoc';
import { RelatorioCampoDoc } from './RelatorioCampoDoc';
import { resolveDocType, type DocumentProps } from './docUtils';

/** Escolhe a moldura visual pelo docType do local e anexa as evidências. */
export const DocumentRenderer: React.FC<DocumentProps> = (props) => {
  const docType = resolveDocType(props.location);

  let doc: React.ReactNode;
  switch (docType) {
    case 'laudo_pericial':
      doc = <LaudoPericialDoc {...props} />;
      break;
    case 'relatorio_campo':
      doc = <RelatorioCampoDoc {...props} />;
      break;
    case 'registro_digital':
      doc = <RegistroDigitalDoc {...props} />;
      break;
    case 'boletim':
      doc = <BoletimDoc {...props} />;
      break;
    case 'depoimento':
    default:
      doc = <DepoimentoDoc {...props} />;
  }

  return (
    <div>
      {doc}
      <Attachments
        attachments={props.location.attachments}
        locationId={props.location.id}
        originCode={props.location.addressCode}
      />
    </div>
  );
};
