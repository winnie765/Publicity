'use client';
import Link from 'next/link';
import type {ComponentProps} from 'react';
import {usePublicLanguage} from './public-language';
import {languageHref} from '../lib/public-language';
export default function PublicLink(props:ComponentProps<typeof Link>){const {language}=usePublicLanguage();return <Link {...props} href={typeof props.href==='string'?languageHref(props.href,language):props.href}/>;}
