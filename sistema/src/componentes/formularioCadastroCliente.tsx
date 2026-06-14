import React, { useEffect, useState } from "react";

const CadastroCliente: React.FC = () => {
    const [tipoCliente, setTipoCliente] = useState<string>('titular');
    const [showModal, setShowModal] = useState<boolean>(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [clientes, setClientes] = useState<any[]>([]);
    const [formValues, setFormValues] = useState<any>({
        nome: '',
        cpf: '',
        rg: '',
        telefone: '',
        endereco: '',
        titularId: ''
    });

    useEffect(() => {
        fetch('/api/clientes')
            .then(res => res.json())
            .then((data) => setClientes(data || []))
            .catch(err => console.error('Erro ao buscar clientes para dependentes:', err));
    }, []);

    const normalizeDigits = (value: string) => value.replace(/\D/g, '');

    const validateFormValues = () => {
        if (!formValues.nome || !formValues.cpf || !formValues.rg) {
            return 'Nome, CPF e RG são obrigatórios.';
        }

        const cpfDigits = normalizeDigits(formValues.cpf);
        if (cpfDigits.length !== 11) {
            return 'CPF deve conter 11 dígitos.';
        }

        const rgDigits = normalizeDigits(formValues.rg);
        if (rgDigits.length < 7) {
            return 'RG deve conter pelo menos 7 dígitos.';
        }

        if (formValues.telefone) {
            const phoneDigits = normalizeDigits(formValues.telefone);
            if (phoneDigits.length < 10) {
                return 'Telefone deve conter pelo menos 10 dígitos.';
            }
        }

        if (tipoCliente === 'dependente' && !formValues.titularId) {
            return 'Selecione o titular para cadastrar o dependente.';
        }

        return null;
    };

    const handleTipoClienteChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        setTipoCliente(event.target.value);
        setErrorMessage(null);
        setSuccessMessage(null);
    };

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const value = event.target.value;
        setFormValues({
            ...formValues,
            [event.target.id]: value
        });
    };

    const clearForm = () => {
        setFormValues({ nome: '', cpf: '', rg: '', telefone: '', endereco: '', titularId: '' });
    };

    const refreshClientes = async () => {
        try {
            const res = await fetch('/api/clientes');
            const data = await res.json();
            if (res.ok) {
                setClientes(data || []);
            }
        } catch (err) {
            console.error('Erro ao atualizar lista de clientes:', err);
        }
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMessage(null);
        setSuccessMessage(null);

        const validationError = validateFormValues();
        if (validationError) {
            setErrorMessage(validationError);
            return;
        }

        try {
            if (tipoCliente === 'titular') {
                const response = await fetch('/api/clientes', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        cli_nome: formValues.nome,
                        cli_cpf: formValues.cpf,
                        cli_rg: formValues.rg,
                        cli_endereco: formValues.endereco,
                        cli_telefone: formValues.telefone,
                    })
                });
                const data = await response.json();
                if (!response.ok) {
                    throw new Error(data.error || 'Erro ao cadastrar cliente.');
                }
                setSuccessMessage('Cliente titular cadastrado com sucesso!');
                clearForm();
                setShowModal(true);
                await refreshClientes();
            } else {
                if (!formValues.titularId) {
                    setErrorMessage('Selecione o titular para cadastrar o dependente.');
                    return;
                }
                const depResponse = await fetch('/api/dependentes', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        dep_nome: formValues.nome,
                        dep_cpf: formValues.cpf,
                        dep_rg: formValues.rg
                    })
                });
                const depData = await depResponse.json();
                if (!depResponse.ok) {
                    throw new Error(depData.error || 'Erro ao cadastrar dependente.');
                }
                const updateResponse = await fetch(`/api/clientes/${formValues.titularId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ dep_id: depData.dep_id })
                });
                const updateData = await updateResponse.json();
                if (!updateResponse.ok) {
                    throw new Error(updateData.error || 'Erro ao associar dependente ao cliente.');
                }
                setSuccessMessage('Dependente cadastrado com sucesso!');
                clearForm();
                setShowModal(true);
                await refreshClientes();
            }
        } catch (err: any) {
            setErrorMessage(err.message || 'Erro inesperado ao cadastrar.');
            console.error(err);
        }
    };

    return (
        <div className="container">
            <h1>Cadastro de Cliente</h1>
            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label htmlFor="tipoCliente">Tipo de Cliente:</label>
                    <select className="form-control" id="tipoCliente" value={tipoCliente} onChange={handleTipoClienteChange}>
                        <option value="titular">Titular</option>
                        <option value="dependente">Dependente</option>
                    </select>
                </div>
                <div className="card mt-3">
                    <div className="card-body">
                        <div className="form-group">
                            <label htmlFor="nome">Nome:</label>
                            <input value={formValues.nome} type="text" className="form-control" id="nome" onChange={handleInputChange} />
                        </div>
                        <div className="form-group">
                            <label htmlFor="cpf">CPF:</label>
                            <input value={formValues.cpf} type="text" className="form-control" id="cpf" onChange={handleInputChange} />
                        </div>
                        <div className="form-group">
                            <label htmlFor="rg">RG:</label>
                            <input value={formValues.rg} type="text" className="form-control" id="rg" onChange={handleInputChange} />
                        </div>
                        {tipoCliente === 'titular' && (
                            <>
                                <div className="form-group">
                                    <label htmlFor="telefone">Telefone:</label>
                                    <input value={formValues.telefone} type="text" className="form-control" id="telefone" onChange={handleInputChange} />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="endereco">Endereço:</label>
                                    <input value={formValues.endereco} type="text" className="form-control" id="endereco" onChange={handleInputChange} />
                                </div>
                            </>
                        )}
                        {tipoCliente === 'dependente' && (
                            <div className="form-group">
                                <label htmlFor="titularId">Selecione o Titular:</label>
                                <select className="form-control" id="titularId" value={formValues.titularId} onChange={handleInputChange}>
                                    <option value="">Selecione um titular</option>
                                    {clientes.map((cliente) => (
                                        <option key={cliente.cli_id} value={cliente.cli_id}>{cliente.cli_nome}</option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>
                </div>
                <button type="submit" className="btn btn-primary mt-3">Cadastrar</button>
                {errorMessage && <div className="alert alert-danger mt-3">{errorMessage}</div>}
                {successMessage && <div className="alert alert-success mt-3">{successMessage}</div>}
            </form>
            {showModal && (
                <div className="modal fade show" style={{ display: 'block' }}>
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Cadastro Efetuado</h5>
                                <button type="button" className="close" onClick={() => setShowModal(false)}>
                                    <span aria-hidden="true">&times;</span>
                                </button>
                            </div>
                            <div className="modal-body">
                                {successMessage || 'O cadastro foi realizado com sucesso!'}
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-primary" onClick={() => setShowModal(false)}>Fechar</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CadastroCliente;
