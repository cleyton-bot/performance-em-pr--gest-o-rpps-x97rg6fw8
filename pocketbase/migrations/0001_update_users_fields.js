migrate(
  (app) => {
    const users = app.findCollectionByNameOrId('users')

    // Adicionar campos de cargo, nível de acesso e vínculo no collection users
    if (!users.fields.getByName('role')) {
      users.fields.add(
        new SelectField({
          name: 'role',
          required: false,
          values: ['admin', 'gestao', 'tecnico', 'conselheiro'],
          maxSelect: 1,
        }),
      )
    }

    if (!users.fields.getByName('position')) {
      users.fields.add(
        new TextField({
          name: 'position',
          required: false,
        }),
      )
    }

    if (!users.fields.getByName('vinculo')) {
      users.fields.add(
        new SelectField({
          name: 'vinculo',
          required: false,
          values: [
            'diretoria',
            'conselho_deliberativo',
            'conselho_fiscal',
            'comite_investimentos',
            'colaborador',
          ],
          maxSelect: 1,
        }),
      )
    }

    if (!users.fields.getByName('phone')) {
      users.fields.add(
        new TextField({
          name: 'phone',
          required: false,
        }),
      )
    }

    // Permitir que usuários autenticados vejam a equipe
    users.listRule = "@request.auth.id != ''"
    users.viewRule = "@request.auth.id != ''"

    app.save(users)
  },
  (app) => {
    const users = app.findCollectionByNameOrId('users')
    const role = users.fields.getByName('role')
    if (role) users.fields.removeByName('role')
    const position = users.fields.getByName('position')
    if (position) users.fields.removeByName('position')
    const vinculo = users.fields.getByName('vinculo')
    if (vinculo) users.fields.removeByName('vinculo')
    const phone = users.fields.getByName('phone')
    if (phone) users.fields.removeByName('phone')
    app.save(users)
  },
)
