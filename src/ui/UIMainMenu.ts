import styles from '@/css/ui.module.css';
import { UIElementBase } from './UIElementBase';
import iconImage from '@/images/opengolfsim.svg';
import { UIDropDownMenu, type UIDropDownMenuItem } from './UIDropDownMenu';
import { app } from '..';

type UIMainMenuOptions = {
  iconUrl?: string;
  iconStyle?: string;
  /** Show "Undo Last Shot" and "Concede Hole" at the top of the menu (course play) */
  gameActions?: boolean;
}

type UIMainMenuGameActionState = {
  canUndo?: boolean;
  canConcede?: boolean;
}
interface UIMainMenuEvents {
  help: () => void;
  settings: () => void;
  stats: () => void;
  exit: () => void;
  undo: () => void;
  concede: () => void;
}

export class UIMainMenu extends UIElementBase<UIMainMenuEvents> {
  dropdown: UIDropDownMenu;
  link: Element;
  #gameActions: boolean;
  #gameActionState: UIMainMenuGameActionState = { canUndo: false, canConcede: true };

  constructor(parent: string | Element, options: UIMainMenuOptions = {}) {
    super(parent);
    this.#gameActions = !!options.gameActions;
    // this.element = document.createElement('div');
    this.link = document.createElement('a');
    
    const image = document.createElement('img');
    image.src = options.iconUrl ?? iconImage;
    image.className = styles.mainMenuIcon;
    if (options.iconStyle) {
      image.style = options.iconStyle;
    }
    this.link.append(image);
    this.element.append(this.link);
    
    this.element.className = styles.mainMenu;
    // this.parent.append(this.element);
 
    this.dropdown = new UIDropDownMenu({
      anchor: this.link, 
      placement: 'bottom-start',
      menuItems: this.#buildMenuItems()
    });

  }

  /** Enable or disable the Undo / Concede entries (only shown with the gameActions option) */
  setGameActions(state: UIMainMenuGameActionState) {
    if (!this.#gameActions) return;
    const next = { ...this.#gameActionState, ...state };
    if (next.canUndo === this.#gameActionState.canUndo && next.canConcede === this.#gameActionState.canConcede) return;
    this.#gameActionState = next;
    this.dropdown.setMenuItems(this.#buildMenuItems());
  }

  #buildMenuItems() {
    const menuItems: UIDropDownMenuItem[] = [
      {
        label: 'Debug Stats',
        id: 'stats',
        action: () => this.emit('stats')
      },
      {
        label: 'Help',
        id: 'help',
        action: () => app.help()
      },
      {
        label: 'Exit',
        id: 'exit',
        action: () => app.exit()
      }      
    ];
    
    if (app.appType !== 'web') {
      // TODO: remove this condition for web and make this open an in-game settings dialog instead
      menuItems.unshift({
        label: 'Settings',
        id: 'settings',
        action: () => app.settings()
      });
    }

    if (this.#gameActions) {
      menuItems.unshift(
        {
          label: 'Undo Last Shot',
          id: 'undo',
          secondary: 'U',
          disabled: !this.#gameActionState.canUndo,
          action: () => { if (this.#gameActionState.canUndo) this.emit('undo'); }
        },
        {
          label: 'Concede Hole',
          id: 'concede',
          secondary: 'G',
          disabled: !this.#gameActionState.canConcede,
          action: () => { if (this.#gameActionState.canConcede) this.emit('concede'); }
        }
      );
    }
    return menuItems;
  }
}