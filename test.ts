import { Schema, DocCollection } from '@blocksuite/store';
import { AffineSchemas } from '@blocksuite/blocks';
const schema = new Schema().register(AffineSchemas);
const workspace = new DocCollection({ schema, id: 'test' });
const doc = workspace.createDoc();
console.log('Doc keys:', Object.keys(doc));
console.log('Slots:', doc.slots);
console.log('rootAdded:', doc.slots?.rootAdded);
