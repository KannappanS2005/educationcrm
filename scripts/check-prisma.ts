
import { Prisma } from '@prisma/client'

function main() {
    console.log('Checking Prisma Client DMMF...')
    const dmmf = Prisma.dmmf
    const studentModel = dmmf.datamodel.models.find((m: any) => m.name === 'Student')
    const hasField = studentModel?.fields.some((f: any) => f.name === 'nextPaymentDate')

    console.log('Student Model found:', !!studentModel)
    console.log('Has nextPaymentDate:', hasField)

    if (hasField) {
        console.log('SUCCESS: Field exists in client DMMF.')
    } else {
        console.error('FAILURE: Field MISSING in client DMMF.')
    }
}

main()
