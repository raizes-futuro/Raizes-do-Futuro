"""Separação manual da pasta `plastic` do TrashNet.

A pasta mistura garrafa PET com galão de leite, pote de fruta, saco e embalagem
metalizada: metade das 482 fotos não é garrafa. Enquanto o projeto tinha uma
classe de plástico só, tudo ia para PET. Com `plastico` separado, isso ensinaria
o modelo a chamar pote de PET, então cada foto foi olhada e classificada.

O número é o do nome do arquivo (`plastic12.jpg` é o 12). O que não está em
nenhuma lista vai para `plastico`.

Critério de PET: garrafa de bebida ou de óleo, transparente ou colorida. Pote
transparente de fruta é feito de PET, mas não entra no fardo de garrafa, e na
tela do app ele é "pote": vai para `plastico`.
"""
from __future__ import annotations

PET: frozenset[int] = frozenset({
    5, 7, 8, 9, 10, 11, 14, 21, 22, 23, 24, 29, 31, 32, 34, 36, 37, 38, 40, 41, 44, 47, 49,
    51, 57, 60, 62, 64, 65, 68, 69, 73, 74, 75, 80, 88, 91, 93, 94, 95, 96,
    98, 100, 104, 105, 106, 114, 115, 116, 119, 121, 122, 123, 124, 126, 127, 128, 129, 130,
    131, 132, 133, 134, 135, 136, 138, 139, 142, 153, 157, 167, 181, 182, 183, 184, 185, 187,
    188, 189, 191,
    200, 202, 208, 209, 216, 217, 222, 224, 227, 230, 234, 235, 236, 241, 251, 255, 260, 262,
    265, 266, 268, 269, 274, 276, 277, 278, 281, 286, 287, 288,
    292, 293, 295, 296, 297, 298, 299, 304, 309, 313, 319, 324, 325, 331, 334, 335, 342, 345,
    346, 350, 351, 353, 358, 359, 360, 361, 362, 370, 371, 373, 374, 375, 376, 378, 379, 380,
    381, 383, 384,
    386, 391, 393, 394, 395, 397, 401, 406, 407, 409, 411, 412, 413, 414, 415, 419, 420, 421,
    425, 428, 430, 432, 433, 439, 440, 441, 444, 445, 447, 458, 468, 470, 471, 472, 473, 474,
    475, 476,
})

# Embalagem metalizada: mesmo destino do "Crisp packet" do TACO.
OUTROS: frozenset[int] = frozenset({456, 457, *range(459, 468), 477, 478})

# Não dá para dizer pela foto (tampa vista de cima, squeeze reutilizável, pedaço
# sem contexto). Ficam fora do treino: rótulo em dúvida ensina errado.
DESCARTADAS: frozenset[int] = frozenset({
    1, 6, 19, 26, 43, 76, 99, 102, 152, 154, 170, 171, 172, 173, 174, 229, 249, 256,
    294, 332, 336, 363, 385, 469, 481, 482,
})


def classe_da_foto(numero: int) -> str | None:
    """Classe da foto `plastic<numero>.jpg`, ou None se ela não entra no treino."""
    if numero in DESCARTADAS:
        return None
    if numero in PET:
        return "PET"
    return "outros" if numero in OUTROS else "plastico"
