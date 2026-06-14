import React, { useState, useEffect } from "react";

const AcomodacaoOption: React.FC<{ id: number | string; label: string }> = ({ id, label }) => (
  <option value={id}>{label}</option>
);

const ClienteOption: React.FC<{ id: number | string; label: string }> = ({ id, label }) => (
  <option value={id}>{label}</option>
);

const CheckIn: React.FC = () => {
  const [acomodacoesList, setAcomodacoesList] = useState<any[]>([]);
  const [clientesList, setClientesList] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/acomodacoes')
      .then(res => res.json())
      .then((data) => setAcomodacoesList(data))
      .catch(err => console.error(err));

    fetch('/api/clientes')
      .then(res => res.json())
      .then((data) => setClientesList(data))
      .catch(err => console.error(err));
  }, []);

  const [acomodacaoSelecionada, setAcomodacaoSelecionada] = useState<number | ''>('');
  const [clienteSelecionado, setClienteSelecionado] = useState<number | ''>('');
  const [popupMessage, setPopupMessage] = useState<string | null>(null);
  const [popupType, setPopupType] = useState<'success' | 'error'>('success');

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!acomodacaoSelecionada) {
      setPopupType('error');
      setPopupMessage('Selecione uma acomodação.');
      return;
    }
    const selected = acomodacoesList.find(a => Number(a.aco_id) === Number(acomodacaoSelecionada));
    if (!selected) {
      setPopupType('error');
      setPopupMessage('Acomodação inválida.');
      return;
    }
    if (selected.aco_diponivel <= 0) {
      setPopupType('error');
      setPopupMessage('Não há unidades disponíveis dessa acomodação. Escolha outra.');
      return;
    }

    // proceed with checkin
    fetch('/api/checkin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        che_data_entrada: new Date().toISOString().slice(0, 19).replace('T', ' '),
        che_data_saida: null,
        dep_id: null,
        cli_id: clienteSelecionado || null,
        aco_id: acomodacaoSelecionada
      })
    }).then(res => {
      if (!res.ok) throw new Error('Erro no checkin');
      setPopupType('success');
      setPopupMessage('Check-in realizado com sucesso!');
      // refresh acomodacoes list to update disponibilidade
      return fetch('/api/acomodacoes').then(r => r.json()).then(d => setAcomodacoesList(d));
    }).catch(err => {
      console.error('Erro no checkin', err);
      setPopupType('error');
      setPopupMessage('Erro ao realizar check-in.');
    });
  };

  return (
    <div className="container opacity-background" >
      <h1>Check-in</h1>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="selectAcomodacao">Selecione a Acomodação:</label>
          <select className="form-control" id="selectAcomodacao" value={acomodacaoSelecionada} onChange={(e) => setAcomodacaoSelecionada(e.target.value ? Number(e.target.value) : '')}>
            <option value="">Selecione uma acomodação</option>
            {acomodacoesList.map((acomodacao) => (
              <AcomodacaoOption key={acomodacao.aco_id} id={acomodacao.aco_id} label={`${acomodacao.aco_nome} (Disp.: ${acomodacao.aco_diponivel})`} />
            ))}
          </select>
        </div>
        <div className="form-group">
            <br></br>
          <label htmlFor="selectCliente">Selecione o Cliente:</label>
          <br></br>
          <select className="form-control" id="selectCliente" value={clienteSelecionado} onChange={(e) => setClienteSelecionado(e.target.value ? Number(e.target.value) : '')}>
            <option value="">Selecione um cliente</option>
            {clientesList.map((cliente) => (
              <ClienteOption key={cliente.cli_id} id={cliente.cli_id} label={cliente.cli_nome} />
            ))}
          </select>
          <br></br>
        </div>
        <button type="submit" className="btn btn-primary">Confirmar Check-in</button>
      </form>

      {popupMessage && (
        <div className={`alert ${popupType === 'success' ? 'alert-success' : 'alert-danger'} mt-3`} role="alert">
          {popupMessage}
        </div>
      )}
    </div>
  );
};

export default CheckIn;

