import "server-only";

import type { Cliente } from "@/types/Cliente";
import type { ClienteRepository } from "./ClienteRepository";

import { createClient } from "@/lib/supabase/server";
import {
  validarNome,
  validarTelefone,
} from "@/lib/validations/cliente";
import {
  normalizarCpf,
  validarCpf,
} from "@/lib/validations/cpf";

export class SupabaseClienteRepository implements ClienteRepository {
  private validarDados(
    dados: Pick<Cliente, "cpf" | "nome" | "telefone" | "endereco">
  ): void {
    if (!validarCpf(dados.cpf)) {
      throw new Error("Informe um CPF válido.");
    }

    if (!validarNome(dados.nome)) {
      throw new Error("Informe um nome válido.");
    }

    if (!validarTelefone(dados.telefone)) {
      throw new Error("Informe um telefone válido.");
    }

    if (!dados.endereco.trim() || dados.endereco.trim().length > 250) {
      throw new Error("O endereço deve ter entre 1 e 250 caracteres.");
    }
  }

  async criar(
    dados: Omit<Cliente, "id" | "status">
  ): Promise<Cliente> {
    this.validarDados(dados);

    const supabase = await createClient();
    const cpf = normalizarCpf(dados.cpf);

    const { data, error } = await supabase
      .from("clientes")
      .insert({
        ...dados,
        cpf,
        status: "ATIVO",
      })
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        throw new Error("Já existe um cliente cadastrado com este CPF.");
      }

      throw new Error("Não foi possível cadastrar o cliente.");
    }

    return data as Cliente;
  }

  async listar(): Promise<Cliente[]> {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("clientes")
      .select("*")
      .eq("status", "ATIVO");

    if (error) {
      throw new Error("Não foi possível listar os clientes.");
    }

    return (data ?? []) as Cliente[];
  }

  async buscarPorCpf(cpf: string): Promise<Cliente | null> {
    const supabase = await createClient();
    const cpfNormalizado = normalizarCpf(cpf);

    const { data, error } = await supabase
      .from("clientes")
      .select("*")
      .eq("cpf", cpfNormalizado)
      .maybeSingle();

    if (error) {
      throw new Error("Não foi possível consultar o cliente.");
    }

    return data as Cliente | null;
  }

  async atualizar(
    cpf: string,
    dados: Partial<Pick<Cliente, "nome" | "telefone" | "endereco">>
  ): Promise<Cliente | null> {
    const supabase = await createClient();
    const cpfNormalizado = normalizarCpf(cpf);

    const clienteAtual = await this.buscarPorCpf(cpfNormalizado);

    if (!clienteAtual) {
      return null;
    }

    const clienteAtualizado = {
      ...clienteAtual,
      ...dados,
    };

    this.validarDados(clienteAtualizado);

    const { data, error } = await supabase
      .from("clientes")
      .update({
        nome: clienteAtualizado.nome,
        telefone: clienteAtualizado.telefone,
        endereco: clienteAtualizado.endereco,
      })
      .eq("cpf", cpfNormalizado)
      .select("*")
      .single();

    if (error) {
      throw new Error("Não foi possível atualizar o cliente.");
    }

    return data as Cliente;
  }

  async inativar(cpf: string): Promise<Cliente | null> {
    const supabase = await createClient();
    const cpfNormalizado = normalizarCpf(cpf);

    const { data, error } = await supabase
      .from("clientes")
      .update({ status: "INATIVO" })
      .eq("cpf", cpfNormalizado)
      .select("*")
      .maybeSingle();

    if (error) {
      throw new Error("Não foi possível inativar o cliente.");
    }

    return data as Cliente | null;
  }
}
