export class DataValidationPipeline {
  static validatePesquisaResultados(resultados: any[]): { valid: boolean; errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!resultados || !Array.isArray(resultados)) {
      return { valid: false, errors: ['Resultados inválidos ou vazios'], warnings: [] };
    }

    if (resultados.length === 0) {
      return { valid: true, errors: [], warnings: ['Nenhum resultado registrado'] };
    }

    const totalPorcentagem = resultados.reduce((sum, r) => sum + Number(r.porcentagem || 0), 0);
    const diff = Math.abs(totalPorcentagem - 100);

    if (diff > 2) {
      errors.push(`Total de intenção de voto (${totalPorcentagem.toFixed(1)}%) difere de 100% em mais de 2 pontos percentuais.`);
    } else if (diff > 0) {
      warnings.push(`Total de intenção de voto (${totalPorcentagem.toFixed(1)}%) difere de 100% em ${diff.toFixed(1)} pontos. Tolerância aceitável.`);
    }

    const nomesVazios = resultados.filter(r => !r.nomeCandidato || r.nomeCandidato.trim() === '');
    if (nomesVazios.length > 0) {
      errors.push(`${nomesVazios.length} resultado(s) com nome de candidato vazio.`);
    }

    const porcentagensInvalidas = resultados.filter(r => Number(r.porcentagem) < 0 || Number(r.porcentagem) > 100);
    if (porcentagensInvalidas.length > 0) {
      errors.push(`${porcentagensInvalidas.length} resultado(s) com porcentagem fora do intervalo 0-100.`);
    }

    const nomesDuplicados = resultados
      .map(r => r.nomeCandidato?.trim().toLowerCase())
      .filter((nome, idx, arr) => nome && arr.indexOf(nome) !== idx);

    if (nomesDuplicados.length > 0) {
      warnings.push(`Candidatos duplicados encontrados: ${nomesDuplicados.join(', ')}.`);
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings
    };
  }

  static validateIAOutput(data: any, expectedType: 'array' | 'object'): { valid: boolean; error?: string } {
    if (!data) {
      return { valid: false, error: 'IA retornou resposta vazia' };
    }

    if (expectedType === 'array' && !Array.isArray(data)) {
      return { valid: false, error: `IA retornou objeto ao invés de array. Tipo recebido: ${Array.isArray(data) ? 'array' : typeof data}` };
    }

    if (expectedType === 'object' && Array.isArray(data)) {
      return { valid: false, error: `IA retornou array ao invés de objeto. Tipo recebido: ${Array.isArray(data) ? 'array' : typeof data}` };
    }

    return { valid: true };
  }

  static validateDossieBens(bens: any[]): { valid: boolean; warnings: string[] } {
    const warnings: string[] = [];

    if (!bens || !Array.isArray(bens)) {
      return { valid: true, warnings: [] };
    }

    const bensComValorNegativo = bens.filter((b: any) => Number(b.valor) < 0);
    if (bensComValorNegativo.length > 0) {
      warnings.push(`${bensComValorNegativo.length} bem(ns) com valor negativo detectado(s).`);
    }

    const bensSemDescricao = bens.filter((b: any) => !b.descricao || b.descricao.trim() === '');
    if (bensSemDescricao.length > 0) {
      warnings.push(`${bensSemDescricao.length} bem(ns) sem descrição.`);
    }

    const anos = bens.map((b: any) => Number(b.ano)).filter((a: number) => !isNaN(a));
    if (anos.length > 1) {
      const max = Math.max(...anos);
      const min = Math.min(...anos);
      if (max - min > 4) {
        warnings.push(`Declaração mistura anos de ${min} a ${max}. Recomenda-se separar por ano.`);
      }
    }

    return { valid: warnings.length === 0, warnings };
  }
}
