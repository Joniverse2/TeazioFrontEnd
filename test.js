const { Schema, DocCollection } = require('@blocksuite/store');
const { AffineSchemas } = require('@blocksuite/blocks');
const schema = new Schema().register(AffineSchemas);
const workspace = new DocCollection({ schema, id: 'test' });
const doc = workspace.createDoc();
console.log(Object.keys(doc.slots));
console.log(doc.slots.rootAdded ? 'rootAdded exists' : 'rootAdded is missing');
