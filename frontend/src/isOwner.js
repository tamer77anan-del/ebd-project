export function isOwner(chalet, user) {
  const found = chalet.owners.find((owner) => owner.user === user.id);
  if (!found) return false;
  return true;
}
