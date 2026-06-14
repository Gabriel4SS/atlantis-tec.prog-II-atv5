import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

type Dependente = {
    dep_nome: string;
    dep_cpf: string;
    dep_rg: string;
};

type Cliente = {
    cli_id: number;
    cli_nome: string;
    cli_cpf: string;
    cli_rg: string;
    cli_telefone?: string;
    cli_endereco?: string;
    dependente?: Dependente | null;
};

type Props = {
    tema: string;
    seletorView: (novaTela: string, evento: Event) => void;
};

const ListaCliente: React.FC<Props> = ({ tema, seletorView }) => {
    const [clienteSelecionadoIndex, setClienteSelecionadoIndex] = useState<number | null>(null);
    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);
    const [messageType, setMessageType] = useState<'success' | 'danger'>('success');
    const [editingClienteId, setEditingClienteId] = useState<number | null>(null);
    const [editValues, setEditValues] = useState<Partial<Cliente>>({});
    const [searchTerm, setSearchTerm] = useState<string>('');

    const fetchClientes = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/clientes');
            const data = await res.json();
            setClientes(data || []);
            setError(null);
        } catch (err) {
            console.error(err);
            setError('Não foi possível carregar os clientes.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchClientes();
    }, []);

    const normalizeDigits = (value: string) => value.replace(/\D/g, '');

    const validateEditValues = () => {
        if (!editValues.cli_nome || !editValues.cli_cpf || !editValues.cli_rg) {
            return 'Nome, CPF e RG são obrigatórios.';
        }

        const cpfDigits = normalizeDigits(editValues.cli_cpf as string);
        if (cpfDigits.length !== 11) {
            return 'CPF deve conter 11 dígitos.';
        }

        const rgDigits = normalizeDigits(editValues.cli_rg as string);
        if (rgDigits.length < 7) {
            return 'RG deve conter pelo menos 7 dígitos.';
        }

        if (editValues.cli_telefone) {
            const phoneDigits = normalizeDigits(editValues.cli_telefone as string);
            if (phoneDigits.length < 10) {
                return 'Telefone deve conter pelo menos 10 dígitos.';
            }
        }

        return null;
    };

    const startEditing = (cliente: Cliente) => {
        setEditingClienteId(cliente.cli_id);
        setEditValues({
            cli_nome: cliente.cli_nome,
            cli_cpf: cliente.cli_cpf,
            cli_rg: cliente.cli_rg,
            cli_telefone: cliente.cli_telefone || '',
            cli_endereco: cliente.cli_endereco || ''
        });
        setMessage(null);
    };

    const cancelEditing = () => {
        setEditingClienteId(null);
        setEditValues({});
        setMessage(null);
    };

    const handleEditChange = (field: keyof Cliente, value: string) => {
        setEditValues({ ...editValues, [field]: value });
    };

    const handleSaveEdit = async (clienteId: number) => {
        const validationError = validateEditValues();
        if (validationError) {
            setMessageType('danger');
            setMessage(validationError);
            return;
        }

        try {
            const response = await fetch(`/api/clientes/${clienteId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    cli_nome: editValues.cli_nome,
                    cli_cpf: editValues.cli_cpf,
                    cli_rg: editValues.cli_rg,
                    cli_endereco: editValues.cli_endereco || null,
                    cli_telefone: editValues.cli_telefone || null
                })
            });
            const data = await response.json();
            if (!response.ok) {
                setMessageType('danger');
                setMessage(data.error || 'Erro ao atualizar cliente.');
                return;
            }
            setMessageType('success');
            setMessage('Cliente atualizado com sucesso.');
            setEditingClienteId(null);
            setEditValues({});
            fetchClientes();
        } catch (err) {
            console.error(err);
            setMessageType('danger');
            setMessage('Erro ao atualizar cliente.');
        }
    };

    const handleDeleteCliente = async (clienteId: number) => {
        if (!window.confirm('Tem certeza que deseja excluir este cliente?')) {
            return;
        }

        try {
            const response = await fetch(`/api/clientes/${clienteId}`, {
                method: 'DELETE'
            });
            const data = await response.json();
            if (!response.ok) {
                setMessageType('danger');
                setMessage(data.error || 'Erro ao excluir cliente.');
                return;
            }
            setMessageType('success');
            setMessage('Cliente excluído com sucesso.');
            setClienteSelecionadoIndex(null);
            setEditingClienteId(null);
            setEditValues({});
            fetchClientes();
        } catch (err) {
            console.error(err);
            setMessageType('danger');
            setMessage('Erro ao excluir cliente.');
        }
    };

    const handleClick = (index: number) => {
        setClienteSelecionadoIndex(clienteSelecionadoIndex === index ? null : index);
    };

    const handleCadastroCliente = () => {
        seletorView('Cadastro', new Event('click'));
    };

    const filteredClientes = clientes.filter((cliente) => {
        const term = searchTerm.toLowerCase();
        return (
            cliente.cli_nome.toLowerCase().includes(term) ||
            cliente.cli_cpf.toLowerCase().includes(term) ||
            cliente.cli_rg.toLowerCase().includes(term)
        );
    });

    return (
        <div className="container-fluid">
            <div className="my-4">
                <h2 className="text-center">Clientes</h2>
                <div className="mb-3">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Pesquisar por nome, CPF ou RG..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                {loading && <div className="alert alert-info">Carregando clientes...</div>}
                {error && <div className="alert alert-danger">{error}</div>}
                {!loading && filteredClientes.length === 0 && !error && <div className="alert alert-warning">Nenhum cliente encontrado.</div>}
                {filteredClientes.map((cliente, clienteIndex) => (
                    <div key={cliente.cli_id}>
                        <button
                            type="button"
                            className="list-group-item list-group-item-action text-start"
                            onClick={() => handleClick(clienteIndex)}
                            style={{ width: '100%', border: 'none', background: 'none' }}
                        >
                            {cliente.cli_nome}
                        </button>
                        {clienteSelecionadoIndex === clienteIndex && (
                            <div className="card mt-3">
                                <div className="card-body">
                                    {message && <div className={`alert alert-${messageType}`}>{message}</div>}
                                    {editingClienteId === cliente.cli_id ? (
                                        <>
                                            <div className="form-group">
                                                <label>Nome</label>
                                                <input className="form-control" value={editValues.cli_nome || ''} onChange={(e) => handleEditChange('cli_nome', e.target.value)} />
                                            </div>
                                            <div className="form-group">
                                                <label>CPF</label>
                                                <input className="form-control" value={editValues.cli_cpf || ''} onChange={(e) => handleEditChange('cli_cpf', e.target.value)} />
                                            </div>
                                            <div className="form-group">
                                                <label>RG</label>
                                                <input className="form-control" value={editValues.cli_rg || ''} onChange={(e) => handleEditChange('cli_rg', e.target.value)} />
                                            </div>
                                            <div className="form-group">
                                                <label>Endereço</label>
                                                <input className="form-control" value={editValues.cli_endereco || ''} onChange={(e) => handleEditChange('cli_endereco', e.target.value)} />
                                            </div>
                                            <div className="form-group">
                                                <label>Telefone</label>
                                                <input className="form-control" value={editValues.cli_telefone || ''} onChange={(e) => handleEditChange('cli_telefone', e.target.value)} />
                                            </div>
                                            <button className="btn btn-success me-2" onClick={() => handleSaveEdit(cliente.cli_id)}>Salvar</button>
                                            <button className="btn btn-secondary" onClick={cancelEditing}>Cancelar</button>
                                        </>
                                    ) : (
                                        <>
                                            <h5 className="card-title">{cliente.cli_nome}</h5>
                                            <p className="card-text">CPF: {cliente.cli_cpf}</p>
                                            <p className="card-text">RG: {cliente.cli_rg}</p>
                                            {cliente.cli_endereco && <p className="card-text">Endereço: {cliente.cli_endereco}</p>}
                                            {cliente.cli_telefone && <p className="card-text">Telefone: {cliente.cli_telefone}</p>}
                                            <p className="card-text">Dependente:</p>
                                            {cliente.dependente ? (
                                                <ul className="list-group">
                                                    <li className="list-group-item">
                                                        {cliente.dependente.dep_nome} - CPF: {cliente.dependente.dep_cpf}, RG: {cliente.dependente.dep_rg}
                                                    </li>
                                                </ul>
                                            ) : (
                                                <p className="card-text">Nenhum dependente registrado.</p>
                                            )}
                                            <div className="mt-3">
                                                <button className="btn btn-outline-primary me-2" onClick={() => startEditing(cliente)}>Editar</button>
                                                <button className="btn btn-danger" onClick={() => handleDeleteCliente(cliente.cli_id)}>Excluir</button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                ))}
                <div className="d-flex justify-content-start mb-3">
                    <Link to="/cadastro" className="btn btn-primary my-4" onClick={handleCadastroCliente}>Cadastrar novo cliente</Link>
                </div>
            </div>
        </div>
    );
};

export default ListaCliente;
