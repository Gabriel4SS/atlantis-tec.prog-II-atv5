import React, { useState, useEffect } from "react";
import '../componentes/paginas.css';
const TelaCheckOut: React.FC = () => {
    const [busca, setBusca] = useState<string>("");
    const [checkins, setCheckins] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [message, setMessage] = useState<string | null>(null);
    const [messageType, setMessageType] = useState<'success' | 'danger'>('success');

    const fetchCheckins = () => {
        setLoading(true);
        fetch('/api/checkins')
            .then(res => res.json())
            .then((data) => {
                setCheckins(data);
                setMessage(null);
            })
            .catch(err => {
                console.error('Erro ao buscar check-ins:', err);
                setMessage('Erro ao buscar check-ins.');
                setMessageType('danger');
            })
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchCheckins();
    }, []);

    const filtrarClientes = (item: any) => {
        const nome = (item.cli_nome || '').toLowerCase();
        return nome.includes(busca.toLowerCase());
    };

    const handleCheckout = (che_id: number) => {
        setMessage(null);
        fetch(`/api/checkins/${che_id}/checkout`, { method: 'POST' })
            .then(res => {
                if (!res.ok) throw new Error('Erro no checkout');
                setMessageType('success');
                setMessage('Check-out realizado com sucesso.');
                fetchCheckins();
            })
            .catch(err => {
                console.error(err);
                setMessageType('danger');
                setMessage('Erro ao realizar o check-out. Tente novamente.');
            });
    };

    return (
        <div className="container">
            <h1 className="mb-4">Lista de Clientes para Check-out</h1>
            <div className="row">
                <div className="col-md-12 mb-4">
                    <div className="input-group mb-3">
                        <input 
                            type="text" 
                            className="form-control search-input" 
                            placeholder="Buscar cliente..." 
                            value={busca} 
                            onChange={(e) => setBusca(e.target.value)} 
                        />
                    </div>
                </div>
                <div className="col-md-12 text-center">
                    <h2>Realizar Check-out</h2>
                    {loading && <p>Carregando...</p>}
                    {message && <div className={`alert alert-${messageType}`}>{message}</div>}
                    {!loading && checkins.filter(filtrarClientes).map((item: any) => (
                        <div key={item.che_id} className="card mb-3">
                            <div className="card-body">
                                <h5 className="card-title">{item.cli_nome || '—'}</h5>
                                <p className="card-text">Quarto: {item.aco_nome || '—'}</p>
                                <button type="button" className="btn btn-primary" onClick={() => handleCheckout(item.che_id)}>Confirmar Check-out</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default TelaCheckOut;
