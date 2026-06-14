import React, { useEffect, useState } from "react";

type Acomodacao = {
    aco_id: number;
    aco_nome: string;
    aco_descricao: string;
    aco_cama_solteiro: number;
    aco_cama_casal: number;
    aco_suite: number;
    aco_climatizado: boolean;
    aco_diponivel: number;
    aco_ocupada: number;
    aco_garagem: boolean;
};

const FormularioAtualizarAcomodacao: React.FC = () => {
    const [acomodacoes, setAcomodacoes] = useState<Acomodacao[]>([]);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [statusType, setStatusType] = useState<'success' | 'danger'>('success');
    const [newAcomodacao, setNewAcomodacao] = useState<Omit<Acomodacao, 'aco_id'>>({
        aco_nome: '',
        aco_descricao: '',
        aco_cama_solteiro: 0,
        aco_cama_casal: 0,
        aco_suite: 0,
        aco_climatizado: false,
        aco_diponivel: 1,
        aco_ocupada: 0,
        aco_garagem: false,
    });

    useEffect(() => {
        fetch('/api/acomodacoes')
            .then(res => res.json())
            .then((data) => setAcomodacoes(data.map((row: any) => ({
                aco_id: row.aco_id,
                aco_nome: row.aco_nome,
                aco_descricao: row.aco_descricao,
                aco_cama_solteiro: Number(row.aco_cama_solteiro),
                aco_cama_casal: Number(row.aco_cama_casal),
                aco_suite: Number(row.aco_suite),
                aco_climatizado: Boolean(row.aco_climatizado),
                aco_diponivel: Number(row.aco_diponivel),
                aco_ocupada: Number(row.aco_ocupada),
                aco_garagem: Boolean(row.aco_garagem),
            }))));
    }, []);

    const updateField = (index: number, field: keyof Acomodacao, value: string | boolean) => {
        const newList = [...acomodacoes];
        const current = newList[index];
        let parsedValue: string | number | boolean = value;

        if (field === 'aco_climatizado' || field === 'aco_garagem') {
            parsedValue = value as boolean;
        } else if (field === 'aco_nome' || field === 'aco_descricao') {
            parsedValue = value as string;
        } else {
            parsedValue = Number(value);
        }

        newList[index] = { ...current, [field]: parsedValue } as Acomodacao;
        setAcomodacoes(newList);
    };

    const handleSave = async (index: number) => {
        const acomodacao = acomodacoes[index];
        setStatusMessage(null);
        try {
            const response = await fetch(`/api/acomodacoes/${acomodacao.aco_id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(acomodacao),
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'Erro ao atualizar acomodação.');
            }
            setStatusType('success');
            setStatusMessage(`Acomodação '${acomodacao.aco_nome}' atualizada com sucesso.`);
        } catch (err: any) {
            console.error(err);
            setStatusType('danger');
            setStatusMessage(err.message || 'Erro ao atualizar acomodação.');
        }
    };

    const handleCreate = async () => {
        setStatusMessage(null);
        if (!newAcomodacao.aco_nome || !newAcomodacao.aco_descricao) {
            setStatusType('danger');
            setStatusMessage('Nome e descrição são obrigatórios para nova acomodação.');
            return;
        }
        try {
            const response = await fetch('/api/acomodacoes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newAcomodacao),
            });
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.error || 'Erro ao criar acomodação.');
            }
            setAcomodacoes([...acomodacoes, { ...newAcomodacao, aco_id: data.aco_id }]);
            setNewAcomodacao({
                aco_nome: '',
                aco_descricao: '',
                aco_cama_solteiro: 0,
                aco_cama_casal: 0,
                aco_suite: 0,
                aco_climatizado: false,
                aco_diponivel: 0,
                aco_ocupada: 0,
                aco_garagem: false,
            });
            setStatusType('success');
            setStatusMessage('Nova acomodação criada com sucesso.');
        } catch (err: any) {
            console.error(err);
            setStatusType('danger');
            setStatusMessage(err.message || 'Erro ao criar acomodação.');
        }
    };

    const handleNewChange = (field: keyof Omit<Acomodacao, 'aco_id'>, value: string | boolean) => {
        const parsedValue: string | number | boolean =
            field === 'aco_nome' || field === 'aco_descricao'
                ? value
                : typeof value === 'string'
                    ? Number(value)
                    : value;

        setNewAcomodacao({
            ...newAcomodacao,
            [field]: parsedValue,
        });
    };

    return (
        <div className="container-fluid">
            <h1>Atualizar Acomodações</h1>
            {statusMessage && <div className={`alert alert-${statusType} mt-3`}>{statusMessage}</div>}
            <div className="list-group">
                {acomodacoes.map((acomodacao, index) => (
                    <div key={acomodacao.aco_id} className="list-group-item mb-3">
                        <div className="form-row">
                            <div className="col-md-6 mb-3">
                                <label>Nome</label>
                                <input className="form-control" value={acomodacao.aco_nome} onChange={e => updateField(index, 'aco_nome', e.target.value)} />
                            </div>
                            <div className="col-md-6 mb-3">
                                <label>Descrição</label>
                                <input className="form-control" value={acomodacao.aco_descricao} onChange={e => updateField(index, 'aco_descricao', e.target.value)} />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="col-md-3 mb-3">
                                <label>Cama solteiro</label>
                                <input type="number" className="form-control" value={acomodacao.aco_cama_solteiro} onChange={e => updateField(index, 'aco_cama_solteiro', e.target.value)} min={0} />
                            </div>
                            <div className="col-md-3 mb-3">
                                <label>Cama casal</label>
                                <input type="number" className="form-control" value={acomodacao.aco_cama_casal} onChange={e => updateField(index, 'aco_cama_casal', e.target.value)} min={0} />
                            </div>
                            <div className="col-md-3 mb-3">
                                <label>Suítes</label>
                                <input type="number" className="form-control" value={acomodacao.aco_suite} onChange={e => updateField(index, 'aco_suite', e.target.value)} min={0} />
                            </div>
                            <div className="col-md-3 mb-3">
                                <label>Disponíveis</label>
                                <input type="number" className="form-control" value={acomodacao.aco_diponivel} onChange={e => updateField(index, 'aco_diponivel', e.target.value)} min={0} />
                            </div>
                        </div>
                        <div className="form-row align-items-center">
                            <div className="col-md-3 mb-3">
                                <label>Ocupadas</label>
                                <input type="number" className="form-control" value={acomodacao.aco_ocupada} onChange={e => updateField(index, 'aco_ocupada', e.target.value)} min={0} />
                            </div>
                            <div className="col-md-3 mb-3 form-check">
                                <input type="checkbox" className="form-check-input" id={`climatizado-${acomodacao.aco_id}`} checked={acomodacao.aco_climatizado} onChange={e => updateField(index, 'aco_climatizado', e.target.checked)} />
                                <label className="form-check-label" htmlFor={`climatizado-${acomodacao.aco_id}`}>Climatizado</label>
                            </div>
                            <div className="col-md-3 mb-3 form-check">
                                <input type="checkbox" className="form-check-input" id={`garagem-${acomodacao.aco_id}`} checked={acomodacao.aco_garagem} onChange={e => updateField(index, 'aco_garagem', e.target.checked)} />
                                <label className="form-check-label" htmlFor={`garagem-${acomodacao.aco_id}`}>Garagem</label>
                            </div>
                        </div>
                        <button className="btn btn-primary" onClick={() => handleSave(index)}>Salvar alterações</button>
                    </div>
                ))}
            </div>

            <div className="card mt-4">
                <div className="card-body">
                    <h4>Nova Acomodação</h4>
                    <div className="form-row">
                        <div className="col-md-6 mb-3">
                            <label>Nome</label>
                            <input className="form-control" value={newAcomodacao.aco_nome} onChange={e => handleNewChange('aco_nome', e.target.value)} />
                        </div>
                        <div className="col-md-6 mb-3">
                            <label>Descrição</label>
                            <input className="form-control" value={newAcomodacao.aco_descricao} onChange={e => handleNewChange('aco_descricao', e.target.value)} />
                        </div>
                    </div>
                    <div className="form-row">
                        <div className="col-md-3 mb-3">
                            <label>Cama solteiro</label>
                            <input type="number" className="form-control" value={newAcomodacao.aco_cama_solteiro} onChange={e => handleNewChange('aco_cama_solteiro', e.target.value)} min={0} />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label>Cama casal</label>
                            <input type="number" className="form-control" value={newAcomodacao.aco_cama_casal} onChange={e => handleNewChange('aco_cama_casal', e.target.value)} min={0} />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label>Suítes</label>
                            <input type="number" className="form-control" value={newAcomodacao.aco_suite} onChange={e => handleNewChange('aco_suite', e.target.value)} min={0} />
                        </div>
                        <div className="col-md-3 mb-3">
                            <label>Disponíveis</label>
                            <input type="number" className="form-control" value={newAcomodacao.aco_diponivel} onChange={e => handleNewChange('aco_diponivel', e.target.value)} min={0} />
                        </div>
                    </div>
                    <div className="form-row align-items-center">
                        <div className="col-md-3 mb-3">
                            <label>Ocupadas</label>
                            <input type="number" className="form-control" value={newAcomodacao.aco_ocupada} onChange={e => handleNewChange('aco_ocupada', e.target.value)} min={0} />
                        </div>
                        <div className="col-md-3 mb-3 form-check">
                            <input type="checkbox" className="form-check-input" id="new-climatizado" checked={newAcomodacao.aco_climatizado} onChange={e => handleNewChange('aco_climatizado', e.target.checked)} />
                            <label className="form-check-label" htmlFor="new-climatizado">Climatizado</label>
                        </div>
                        <div className="col-md-3 mb-3 form-check">
                            <input type="checkbox" className="form-check-input" id="new-garagem" checked={newAcomodacao.aco_garagem} onChange={e => handleNewChange('aco_garagem', e.target.checked)} />
                            <label className="form-check-label" htmlFor="new-garagem">Garagem</label>
                        </div>
                    </div>
                    <button className="btn btn-success" onClick={handleCreate}>Criar nova acomodação</button>
                </div>
            </div>
        </div>
    );
};

export default FormularioAtualizarAcomodacao;
