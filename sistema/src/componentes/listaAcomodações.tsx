import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

type Acomodacao = {
    aco_id: number;
    nome: string;
    descricao: string;
    especificacoes: string[];
    disponiveis: number;
    ocupadas: number;
};

type Props = {
    tema: string;
    seletorView: (novaTela: string, evento: Event) => void;
};

const ListaAcomodacoes: React.FC<Props> = ({ tema, seletorView }) => {
    const [acomodacaoSelecionadaIndex, setAcomodacaoSelecionadaIndex] = useState<number | null>(null);
    const [acomodacoes, setAcomodacoes] = useState<Acomodacao[]>([]);

    useEffect(() => {
        fetch('/api/acomodacoes')
            .then(res => res.json())
            .then((data) => {
                const mapped = data.map((row: any) => ({
                    aco_id: row.aco_id,
                    nome: row.aco_nome,
                    descricao: row.aco_descricao,
                    especificacoes: [
                        `Cama solteiro: ${row.aco_cama_solteiro}`,
                        `Cama casal: ${row.aco_cama_casal}`,
                        `Suíte: ${row.aco_suite}`,
                        `Climatizado: ${row.aco_climatizado ? 'sim' : 'não'}`,
                        `Garagem: ${row.aco_garagem ? 'sim' : 'não'}`
                    ],
                    disponiveis: row.aco_diponivel,
                    ocupadas: row.aco_ocupada
                })).sort((a: Acomodacao, b: Acomodacao) => b.disponiveis - a.disponiveis);
                setAcomodacoes(mapped);
            })
            .catch(err => console.error('Erro ao buscar acomodações:', err));
    }, []);

    const handleClick = (acomodacaoIndex: number) => {
        if (acomodacaoSelecionadaIndex === acomodacaoIndex) {
            setAcomodacaoSelecionadaIndex(null);
        } else {
            setAcomodacaoSelecionadaIndex(acomodacaoIndex);
        }
    };

    return (
        <div className="container-fluid">

            <div className="my-4 acomodacoes-grid">
                {acomodacoes.map((acomodacao, acomodacaoIndex) => (
                    <div key={acomodacao.aco_id} className="custom-card list-group-item" style={{ background: tema }}>
                        <div onClick={() => handleClick(acomodacaoIndex)} style={{ cursor: 'pointer' }}>
                            <h5 className="card-title">{acomodacao.nome}</h5>
                            <p className="lead">Disponíveis: {acomodacao.disponiveis} • Ocupadas: {acomodacao.ocupadas}</p>
                        </div>

                        {acomodacaoSelecionadaIndex === acomodacaoIndex && (
                            <div className="card mt-3">
                                <div className="card-body">
                                    <h5 className="card-title">{acomodacao.nome}</h5>
                                    <p className="card-text">{acomodacao.descricao}</p>
                                    <div className="mt-3">
                                        <h6>Especificações:</h6>
                                        <ul>
                                            {acomodacao.especificacoes.map((item, index) => (
                                                <li key={index}>{item}</li>
                                            ))}
                                        </ul>
                                        <Link to="/check-in" className="btn btn-success mt-3">Check-in</Link>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                ))}
            </div>
            <Link to="/cadastro-acomodacao" className="btn btn-primary">Atualizar acomodações</Link>

        </div>
    );
};

export default ListaAcomodacoes;
