import db from './db';

export interface MenuItem {
    id: number;
    title: string;
    link: string;
    parent_id: number | null;
    children: MenuItem[];
}

export function getMenus(): MenuItem[] {
    const menus = db.prepare('SELECT * FROM menus WHERE is_visible = 1 ORDER BY parent_id NULLS FIRST, sort_order ASC').all() as any[];

    const menuMap = new Map<number, MenuItem>();
    const rootMenus: MenuItem[] = [];

    menus.forEach(m => {
        m.children = [];
        menuMap.set(m.id, m);
    });

    menus.forEach(m => {
        if (m.parent_id) {
            const parent = menuMap.get(m.parent_id);
            if (parent) {
                parent.children.push(m);
            }
        } else {
            rootMenus.push(m);
        }
    });

    return rootMenus;
}
