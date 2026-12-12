#!/usr/bin/env bash
# Informa se uma versão de pacote existe no npm.
# Uso: tools/npm-versao.sh @escopo/pacote 0.0.2
# Saída: 0 = existe, 1 = não existe (E404 confirmado), 2 = erro de registro, rede ou autenticação.
set -uo pipefail
pacote="$1"
versao="$2"
if saida=$(npm view "${pacote}@${versao}" version 2>&1); then
  exit 0
fi
if printf '%s' "$saida" | grep -q 'E404'; then
  exit 1
fi
echo "Erro ao consultar o npm para ${pacote}@${versao}: ${saida}" >&2
exit 2
