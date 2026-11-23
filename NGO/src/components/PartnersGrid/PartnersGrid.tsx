import React from 'react';
import budzirkaLogo from '../../assets/budzirka.png';
import pravoLogo from '../../assets/pravo.png';
import unitLogo from '../../assets/unit.png';
import logo47 from '../../assets/47.png';
import veteransLogo from '../../assets/veterans.png';
import advocatLogo from '../../assets/advocat.png';
import './PartnersGrid.scss';

export const PartnersGrid: React.FC = () => {
  const partners = [
    { name: 'Budzirka', logo: budzirkaLogo },
    { name: 'Pravo', logo: pravoLogo },
    { name: 'Unit', logo: unitLogo },
    { name: '47', logo: logo47 },
    { name: 'Veterans', logo: veteransLogo },
    { name: 'Advocat', logo: advocatLogo },
  ];

  return (
    <div className="partners-grid-section">
      <h2>Наші партнери</h2>
      <div className="partners-grid">
        {partners.map((partner, index) => (
          <div key={index} className="partner-card">
            <img src={partner.logo} alt={partner.name} />
          </div>
        ))}
      </div>
    </div>
  );
};