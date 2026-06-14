import React, { useState, useEffect } from "react";
import '../componentes/paginas.css';

const QuartoOcupado: React.FC<{ nome: string; ocupadas: number }> = ({ nome, ocupadas }) => (
    <div className="card mb-3">
        <div className="card-body">
            <p className="card-text">{nome} — Ocupadas: {ocupadas}</p>
        </div>
    </div>
);

const QuartoVago: React.FC<{ nome: string; disponiveis: number }> = ({ nome, disponiveis }) => (
    <div className="card mb-3">
        <div className="card-body">
            <p className="card-text">{nome} — Disponíveis: {disponiveis}</p>
        </div>
    </div>
);

const TelaHospedagem: React.FC = () => {
    const [acomodacoes, setAcomodacoes] = useState<any[]>([]);

    useEffect(() => {
        fetch('/api/acomodacoes')
            .then(res => res.json())
            .then((data) => setAcomodacoes(data))
            .catch(err => console.error('Erro ao buscar acomodações:', err));
    }, []);

    return (
        <div className="container text-center">
            <h1 className="mb-4">Status dos Quartos</h1>
            <div className="row mb-4">
                <div className="col-md-6 text-center">
                    <h2>Quartos Ocupados</h2>
                    {acomodacoes.map((a) => (
                        <QuartoOcupado key={a.aco_id} nome={a.aco_nome} ocupadas={a.aco_ocupada} />
                    ))}
                </div>
                <div className="col-md-6 text-center">
                    <h2>Quartos Disponíveis</h2>
                    {acomodacoes.map((a) => (
                        <QuartoVago key={a.aco_id} nome={a.aco_nome} disponiveis={a.aco_diponivel} />
                    ))}
                </div>
            </div>
        </div>
    );
};

export default TelaHospedagem;
