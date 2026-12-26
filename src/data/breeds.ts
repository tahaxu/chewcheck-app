import { PetSpecies } from '../types/chewcheck';

export const DOG_BREEDS = [
  'Corgi',
  'Golden Retriever',
  'Labrador Retriever',
  'French Bulldog',
  'German Shepherd',
  'Poodle',
  'Beagle',
  'Dachshund',
  'Shih Tzu',
  'Siberian Husky',
  'Pug',
  'Australian Shepherd',
  'Chihuahua',
  'Yorkshire Terrier',
  'Boxer',
  'Cavalier King Charles Spaniel',
  'Border Collie',
  'Rottweiler',
  'Bernese Mountain Dog',
  'Maltese',
  'Mixed Breed',
] as const;

export const CAT_BREEDS = [
  'Domestic Shorthair',
  'Domestic Longhair',
  'British Shorthair',
  'Ragdoll',
  'Maine Coon',
  'Persian',
  'Siamese',
  'Scottish Fold',
  'Bengal',
  'Sphynx',
  'Russian Blue',
  'Abyssinian',
  'American Shorthair',
  'Norwegian Forest Cat',
  'Mixed Breed',
] as const;

export function getBreedsForSpecies(species: PetSpecies): readonly string[] {
  return species === 'dog' ? DOG_BREEDS : CAT_BREEDS;
}
