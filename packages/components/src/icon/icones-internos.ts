// Ícones que os componentes do Tangerine usam, pré-registrados (DA-42a). Só do estilo sólido, com o nome canônico do Font Awesome.
// O restante do conjunto nunca entra aqui: o produto importa o módulo do ícone e chama `registerIcons`.
import { faArrowDown } from '@auronforge/tangerine-icons/fa/solid/arrow-down.js';
import { faArrowUpRightFromSquare } from '@auronforge/tangerine-icons/fa/solid/arrow-up-right-from-square.js';
import { faBars } from '@auronforge/tangerine-icons/fa/solid/bars.js';
import { faCheck } from '@auronforge/tangerine-icons/fa/solid/check.js';
import { faChevronRight } from '@auronforge/tangerine-icons/fa/solid/chevron-right.js';
import { faCircleCheck } from '@auronforge/tangerine-icons/fa/solid/circle-check.js';
import { faCircleExclamation } from '@auronforge/tangerine-icons/fa/solid/circle-exclamation.js';
import { faCircleInfo } from '@auronforge/tangerine-icons/fa/solid/circle-info.js';
import { faCircleXmark } from '@auronforge/tangerine-icons/fa/solid/circle-xmark.js';
import { faEyeSlash } from '@auronforge/tangerine-icons/fa/solid/eye-slash.js';
import { faEye } from '@auronforge/tangerine-icons/fa/solid/eye.js';
import { faMagnifyingGlass } from '@auronforge/tangerine-icons/fa/solid/magnifying-glass.js';
import { faMinus } from '@auronforge/tangerine-icons/fa/solid/minus.js';
import { faTriangleExclamation } from '@auronforge/tangerine-icons/fa/solid/triangle-exclamation.js';
import { faXmark } from '@auronforge/tangerine-icons/fa/solid/xmark.js';

export const ICONES_INTERNOS = [
  faArrowDown,
  faArrowUpRightFromSquare,
  faBars,
  faCheck,
  faChevronRight,
  faCircleCheck,
  faCircleExclamation,
  faCircleInfo,
  faCircleXmark,
  faEye,
  faEyeSlash,
  faMagnifyingGlass,
  faMinus,
  faTriangleExclamation,
  faXmark,
] as const;
